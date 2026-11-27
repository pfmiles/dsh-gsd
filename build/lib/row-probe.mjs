#!/usr/bin/env node
// dsh-gsd row-probe — 行级探针：把 cordis.patch.yml 插入的每一行，按宿主的真实
// 解析规则（从 profile 目录解析包、读 manifest、用宿主的 evaluatePluginCompatibility
// 求值）过一遍，回答"装完之后这些行会不会被宿主禁用"。
//
// 为什么需要它：bundle 自己的 engines.dsh 只覆盖 dsh-gsd 这一行；hooks 桥是另一个
// 包，宿主比对的是桥包自己 manifest 里的 exact peer。插件"装得上"不等于"行活得
// 下来"——2026-11-27 在 dsh 0.2.2-rc.5 上实测到桥行被 disable 就是这个缺口。
// compat-probe 只看插件自己的 manifest，故补这一层。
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
    const pinned = expected.bridge && expected.bridge[row.name]
    if (pinned !== undefined && manifest.version !== pinned) {
      findings.push({
        rowId: row.id,
        name: row.name,
        code: 'pin-drift',
        version: manifest.version,
        detail: `resolved ${manifest.version} != pinned ${pinned}`,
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

function hostCandidates(explicit) {
  if (explicit) return [join(resolve(explicit), 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js')]
  const list = [
    join(root, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
    join(root, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'),
  ]
  const install = (process.env.DSH_INSTALL_DIR || '').trim()
  if (install !== '') list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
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

  const profileRequire = createRequire(join(profileDir, 'package.json'))
  const resolveManifest = (name) => {
    try {
      return JSON.parse(readFileSync(profileRequire.resolve(`${name}/package.json`), 'utf8'))
    } catch {
      return null
    }
  }

  const lineKey = parseLine(pkg.version)
  const activeLine = pins.lines[lineKey]
  const rows = parseRows(patches)
  const result = evaluateRows({
    rows,
    resolveManifest,
    evaluate: host.evaluatePluginCompatibility,
    dshVersion: values.dsh,
    expected: {
      bridge: (activeLine && activeLine.bridge) || {},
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