#!/usr/bin/env node
// dsh-gsd row-probe — 行级探针：把 cordis.patch.yml 插入的每一行，按宿主的真实
// 解析规则（从 profile 目录解析包、读 manifest、用宿主的 evaluatePluginCompatibility
// 求值）过一遍，回答"装完之后这些行会不会被宿主禁用"。
//
// 为什么需要它：宿主兼容闸按行读"该行指向的包"的 manifest。行改指后
// （gsd-hooks-bridge → dsh-gsd/bridge），两行指向的都是本包——engines.dsh:"*" 同时
// 放行两行；若哪一行解析到别的包或别的版本（same-manifest 漂移），"装得上"不等于
// "行活得下来"（2026-11-27 在 dsh 0.2.2-rc.5 上实测到桥行被 disable 就是该缺口）。
// compat-probe 只看插件自己的 manifest，故补这一层。
// WR-02（评审修复）：除 manifest 求值外，桥行模块本体（dsh-gsd/bridge）还要真
// import 一次并断言四个 re-export 导出名在场——此前探针对行模块零装载，bridge.js
// 一旦断（上游导出面变化 / registry 重发坏包）所有门仍全绿而用户 boot 静默失效。
// 失败记 row-load finding、exit 2（fail-closed）。
//
// Usage: node build/lib/row-probe.mjs --profile <profile-dir> --dsh <runtime-version>
//        [--host <dsh-install-dir>]   缺省从仓库 node_modules 或 DSH_INSTALL_DIR 找宿主
//
// Exit codes: 0 全部行可加载 / 1 IO·环境不成立 / 2 有行会被禁用或 pin 漂移。
import { existsSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const finish = (code, msg) => {
  if (msg) (code === 0 ? console.log : console.error)(msg)
  process.exit(code)
}

// 从 patch 文本里抽出 insert 的行：(id, name) 二元组。本仓 patch 只有"先 id 后
// name"的两行形态，故用逐行状态机而不是引入 YAML 依赖（与 check-pins 同一纪律）。
export function parseRows(text) {
  const rows = []
  let pendingId = null
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\s+#.*$/, '')
    const id = /^\s*-\s*id:\s*(.+?)\s*$/.exec(line)
    if (id) {
      pendingId = id[1].replace(/^['"]|['"]$/g, '')
      continue
    }
    const name = /^\s*name:\s*(.+?)\s*$/.exec(line)
    if (name && pendingId !== null) {
      rows.push({ id: pendingId, name: name[1].replace(/^['"]|['"]$/g, '') })
      pendingId = null
    }
  }
  return rows
}

// 行名 → 裸包名。行名带 subpath（dsh-gsd/bridge）时先剥成裸名再拼 /package.json，
// 复刻宿主 barePackageName（profile-resolution/resolver.ts:163-171）——直接拼
// subpath 会撞 exports 墙（dsh-gsd/bridge/package.json 不是导出路径 →
// ERR_PACKAGE_PATH_NOT_EXPORTED）。
const bare = (name) => name.replace(/^@([^/]+)\/([^/]+)\/.*$/, '@$1/$2').replace(/^([^/@]+)\/.*$/, '$1')

// 纯判定：给定行、manifest 解析器与宿主求值器，产出 findings。
// 依赖注入是为了让 tests 不依赖已安装的宿主（本地仓库无 node_modules 也能跑）。
export function evaluateRows({ rows, resolveManifest, evaluate, dshVersion, expected = {} }) {
  const findings = []
  for (const row of rows) {
    let manifest = null
    try {
      manifest = resolveManifest(row.name)
    } catch (e) {
      findings.push({ rowId: row.id, name: row.name, code: 'unresolved', detail: e && e.message ? e.message : String(e) })
      continue
    }
    if (!manifest) {
      findings.push({ rowId: row.id, name: row.name, code: 'unresolved', detail: 'manifest not found in the profile' })
      continue
    }
    const issue = evaluate(manifest, {}, dshVersion)
    if (issue !== undefined) {
      findings.push({
        rowId: row.id,
        name: row.name,
        code: 'incompatible',
        version: manifest.version,
        detail: JSON.stringify(issue.requirements ?? issue),
      })
    }
    if (row.name === expected.pluginName && expected.pluginVersion !== undefined && manifest.version !== expected.pluginVersion) {
      findings.push({
        rowId: row.id,
        name: row.name,
        code: 'pin-drift',
        version: manifest.version,
        detail: `installed ${manifest.version} != repo ${expected.pluginVersion} (install a fresh build)`,
      })
    }
    // same-manifest 判定（D-02 机制锚）：指向本包 subpath 的行（bare name === 本包名但
    // 行名带 subpath），解析出的 manifest 必须就是本包自身且版本一致——解析到别的包
    // （旧桥包 pin 形态，name 改指没跟上 profile 快照）或别的版本都算 pin-drift，
    // 不再按键查桥包名。
    const bareOf = bare(row.name)
    if (bareOf !== row.name && bareOf === expected.pluginName &&
        (manifest.name !== expected.pluginName || manifest.version !== expected.pluginVersion)) {
      findings.push({
        rowId: row.id,
        name: row.name,
        code: 'pin-drift',
        version: manifest.version,
        detail: `resolved ${manifest.name}@${manifest.version} != repo ${expected.pluginName}@${expected.pluginVersion} (rows renamed to this package must resolve to its own manifest)`,
      })
    }
  }
  return { ok: findings.length === 0, findings }
}

// 版本串 → 行号（三位去点标签），只用于从 pins 里取出该版本的 bridge 表。
export function parseLine(version) {
  const m = /\.dsh(\d{3})$/.exec(String(version))
  return m ? m[1] : ''
}

// 宿主 boot 候选：--host 显式隔离目录（CI 矩阵形态）下取两级候选——npm 默认
// hoisting 顶部层 + @deepseek-ai/dsh 嵌套层（dsh<rc.5 系与 dsh-gsd tgz 同树
// co-install 时 npm 会因本包 exact rc.5 peer 把旧宿主大部 deps 重嵌套进
// dsh/node_modules，2026-11-30 七格 CI 首跑红后补）；否则回退 repo node_modules
// 同两级 hoisting 与 DSH_INSTALL_DIR。
function hostCandidates(explicit) {
  if (explicit) {
    const hostRoot = resolve(explicit)
    return [
      join(hostRoot, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
      join(hostRoot, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
    ]
  }
  const list = [
    join(root, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
    join(root, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
  ]
  const install = (process.env.DSH_INSTALL_DIR || '').trim()
  if (install !== '') {
    // WR-03（评审修复）：DSH_INSTALL_DIR 回退也要给嵌套层候选——dsh<rc.5 系同树
    // co-install 时 boot 会被重嵌套进 dsh/node_modules，只查顶部层会假缺席。
    list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
    list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
  }
  return list
}

async function main() {
  const { values } = parseArgs({
    options: {
      profile: { type: 'string' },
      dsh: { type: 'string' },
      host: { type: 'string' },
    },
  })
  if (!values.profile) finish(1, 'row-probe: --profile <profile-dir> is required')
  if (!values.dsh) finish(1, 'row-probe: --dsh <runtime-version> is required')
  const profileDir = resolve(values.profile)

  let patches, pkg, pins
  try {
    patches = await readFile(join(root, 'cordis.patch.yml'), 'utf8')
    pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
    pins = JSON.parse(await readFile(join(root, 'build', 'assets', 'pins.json'), 'utf8'))
  } catch (e) {
    finish(1, `row-probe: cannot read plugin sources — ${e && e.message ? e.message : e}`)
  }

  let host = null
  let hostDir = null
  const candidates = hostCandidates(values.host)
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue
    try {
      host = await import(pathToFileURL(candidate).href)
      hostDir = resolve(dirname(candidate), '..')
      break
    } catch {
      /* try the next candidate */
    }
  }
  if (!host || typeof host.evaluatePluginCompatibility !== 'function') {
    finish(1, `row-probe: cannot load the DSH host boot module — tried ${candidates.map((c) => `'${c}'`).join(', ')}; pass --host or set DSH_INSTALL_DIR`)
  }

  // WR-02（评审修复）：宿主版本守卫——与 compat-probe:91-99 同形。错位 first-match
  // 宿主（hoisting 顶部残留的其它版本）会让行求值对着错误的真值说全绿。
  let hostVersion
  try {
    hostVersion = JSON.parse(await readFile(join(hostDir, 'package.json'), 'utf8')).version
  } catch (e) {
    finish(1, `row-probe: cannot read host package.json at ${hostDir} — ${e && e.message ? e.message : e}`)
  }
  if (hostVersion !== values.dsh) {
    finish(1, `row-probe: host boot version ${hostVersion} != requested ${values.dsh}`)
  }

  const profileRequire = createRequire(join(profileDir, 'package.json'))
  // 裸名化：subpath 行名先剥成裸包名再拼 /package.json（复用模块级 bare，对齐宿主
  // barePackageName）——dsh-gsd/bridge 解析到的是本包 package.json，不是 bridge 子路径。
  const resolveManifest = (name) => {
    try {
      return JSON.parse(readFileSync(profileRequire.resolve(`${bare(name)}/package.json`), 'utf8'))
    } catch {
      return null
    }
  }

  const rows = parseRows(patches)
  // WR-01（评审修复）：patch 行集合退化时不判绿——0 行/部分行会让 "all N rows
  // load" 变成真空绿（什么也没验却 exit 0）。断言恰好本包两行、按名排序比对。
  const declared = rows.map((r) => r.name).sort().join(',')
  if (declared !== 'dsh-gsd,dsh-gsd/bridge') {
    finish(2, `row-probe: unexpected patch rows [${declared}] — expected exactly dsh-gsd + dsh-gsd/bridge (refusing a degenerate row check)`)
  }
  const result = evaluateRows({
    rows,
    resolveManifest,
    evaluate: host.evaluatePluginCompatibility,
    dshVersion: values.dsh,
    expected: {
      pluginName: pkg.name,
      pluginVersion: pins.version,
    },
  })

  if (pkg.version !== pins.version) {
    result.findings.push({
      rowId: '(package)',
      name: 'dsh-gsd',
      code: 'pin-drift',
      version: pkg.version,
      detail: `package.json ${pkg.version} != pins.json ${pins.version}`,
    })
    result.ok = false
  }

  // 桥行模块本体的真装入（08.1-REVIEW WR-02）：行改指后所有探针只验 manifest
  // 满足性、从不 import 行模块。bridge.js 的 re-export 一旦断——未来 pin 升级后
  // 上游导出面变化、或 registry 在被测窗口内重发损坏包——所有门依旧全绿，只有
  // 用户 boot 时 hooks 行静默失效。这里补上最后一块：真 import 已装 bridge.js 并
  // 断言四个导出名（与 bridge.js:13 的 re-export 面逐字一致）在场。
  //
  // 候选序：profile 已装本包（finding 形态）→ --host/DSH_INSTALL_DIR 隔离树里的
  // 本包真身（CI 形态；行模块的整条依赖链——含 @deepseek-ai/dsh-hooks-claude-code
  // 传递需要的 dsh-llm——在宿主树上解析，而 file: 装出的 profile 不一定含全部
  // 宿主传递依赖）。任一候选可装入且四导出在场即过；全部 ERR_MODULE_NOT_FOUND
  // 或某候选以其它错误失败（文件在场但损坏/导出面断）→ row-load finding、exit 2。
  const bridgeRow = rows.find((row) => row.name === 'dsh-gsd/bridge')
  if (bridgeRow) {
    const bridgeUrls = []
    try {
      bridgeUrls.push(profileRequire.resolve(bridgeRow.name))
    } catch {
      /* profile 解析不到 → 试宿主树 */
    }
    const hostRoot = values.host ? resolve(values.host) : (process.env.DSH_INSTALL_DIR || '').trim()
    if (hostRoot !== '') bridgeUrls.push(join(hostRoot, 'node_modules', 'dsh-gsd', 'bridge.js'))

    let bridgeMod = null
    let loadError = null
    for (const url of bridgeUrls) {
      try {
        bridgeMod = await import(pathToFileURL(url).href)
        loadError = null
        break
      } catch (error) {
        loadError = error
        const absent = error && error.code === 'ERR_MODULE_NOT_FOUND'
        if (!absent) break
      }
    }
    if (bridgeMod) {
      for (const key of ['Config', 'apply', 'inject', 'name']) {
        if (typeof bridgeMod[key] === 'undefined') {
          result.findings.push({
            rowId: bridgeRow.id,
            name: bridgeRow.name,
            code: 'row-load',
            detail: `installed ${bridgeRow.name} does not export ${key}`,
          })
        }
      }
    } else {
      result.findings.push({
        rowId: bridgeRow.id,
        name: bridgeRow.name,
        code: 'row-load',
        detail: `cannot import ${bridgeRow.name} (tried ${bridgeUrls.join(', ') || 'no candidate'}): ${loadError && loadError.message ? loadError.message : loadError}`,
      })
    }
  }
  if (result.findings.some((f) => f.code === 'row-load')) result.ok = false

  for (const row of rows) {
    const manifest = resolveManifest(row.name)
    console.log(`row ${row.id}: ${row.name}${manifest ? `@${manifest.version}` : ' (unresolved)'}`)
  }
  for (const f of result.findings) {
    console.error(`row-probe: ${f.code} — row ${f.rowId} (${f.name}${f.version ? `@${f.version}` : ''}): ${f.detail}`)
  }
  if (!result.ok) finish(2, `row-probe: ${result.findings.length} finding(s) against dsh ${values.dsh}`)
  console.log(`row-probe: all ${rows.length} rows load under dsh ${values.dsh} (host ${hostDir})`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => finish(1, `row-probe: unexpected failure — ${e && e.message ? e.message : e}`))
}