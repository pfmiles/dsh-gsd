#!/usr/bin/env node
// dsh-gsd compat-probe — ask the DSH host itself whether this plugin manifest
// (package.json) is compatible with a given DSH runtime version. The host's
// evaluatePluginCompatibility is the ONLY compatibility truth; this probe
// forwards parameters and asserts the return contract, never local semver math.
// D-03 后矩阵七格全部 install-ok:--expect 只剩 install-ok 一个合法值,负向对照
// 退场为 tests/bridge-gate.test.mjs 的 doctored fixture 机制回归,本探针不接受。
//
// Usage: node build/lib/compat-probe.mjs --dsh <runtime-version> --expect install-ok
//        [--host <dsh-install-dir>]   缺省从仓库 node_modules 或 DSH_INSTALL_DIR 找宿主
//
// Exit codes: 0 result matches --expect / 1 IO·parse·environment mismatch /
// 2 evaluation result does not match --expect (matrix cell red).
import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const finish = (code, msg) => {
  if (msg) (code === 0 ? console.log : console.error)(msg)
  process.exit(code)
}

async function main() {
  const { values } = parseArgs({
    options: {
      dsh: { type: 'string' },
      expect: { type: 'string' },
      host: { type: 'string' },
    },
  })
  if (!values.dsh) {
    finish(1, 'compat-probe: --dsh <runtime-version> is required')
  }
  if (values.expect !== 'install-ok') {
    finish(1, `compat-probe: --expect '${values.expect ?? ''}' 已退役（负向退场为 tests/bridge-gate.test.mjs 的 fixture 机制回归）`)
  }

  let manifest
  try {
    manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  } catch (e) {
    finish(1, `compat-probe: cannot load plugin manifest — ${e && e.message ? e.message : e}`)
  }

  // Host module candidates（与 row-probe.mjs hostCandidates 同形态）:--host 显式
  // 给出隔离安装目录时只查该目录（CI 矩阵形态——宿主装在
  // $RUNNER_TEMP/dsh-host-<matrix.dsh> 隔离目录，repo node_modules 零宿主安装）；
  // 显式目录下取两级候选：npm 默认 hoisting 的顶部层 + @deepseek-ai/dsh 嵌套层
  // （2026-11-30 七格 CI 首跑后补：dsh<rc.5 系与 dsh-gsd tgz 同树 co-install 时，
  // 本包的 exact rc.5 peer 会令 npm 把旧宿主大部 deps 重嵌套进 dsh/node_modules
  // ——嵌套层正是该形态下 dsh-app-boot 的真实落点，顶部层缺席 ≠ 缺件）。
  // 否则回退 repo node_modules 同两级 hoisting 与 DSH_INSTALL_DIR。
  // 宿主是 ESM（"type": "module"）——动态 import only，绝不 createRequire 硬
  // require（T-2-03：错宿主的伪装由下一步 hostVersion === --dsh 守卫拦下）。
  const candidates = (() => {
    if (values.host) {
      const hostRoot = resolve(values.host)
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
      // WR-03（评审修复）：与 row-probe 同形——DSH_INSTALL_DIR 回退同样给嵌套层
      // 候选（dsh<rc.5 系同树 co-install 时 boot 重嵌套进 dsh/node_modules）。
      list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
      list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
    }
    return list
  })()
  let host = null
  let hostPackageDir = null
  let lastError = null
  for (const candidate of candidates) {
    try {
      host = await import(pathToFileURL(candidate).href)
      hostPackageDir = resolve(dirname(candidate), '..')
      break
    } catch (e) {
      lastError = e
    }
  }
  if (!host) {
    finish(1, `compat-probe: cannot resolve the DSH host boot module — tried ${candidates.map((c) => `'${c}'`).join(', ')}; last error: ${lastError && lastError.message ? lastError.message : lastError} (pass --host <dsh-install-dir> when the host lives in an isolated matrix install)`)
  }

  // Environment guard: the loaded host must BE the requested runtime version —
  // a hoisted stray copy resolves to the wrong truth (T-2-03).
  let hostVersion
  try {
    hostVersion = JSON.parse(await readFile(join(hostPackageDir, 'package.json'), 'utf8')).version
  } catch (e) {
    finish(1, `compat-probe: cannot read host package.json at ${hostPackageDir} — ${e && e.message ? e.message : e}`)
  }
  if (hostVersion !== values.dsh) {
    finish(1, `compat-probe: host boot version ${hostVersion} != requested ${values.dsh}`)
  }

  // Host evaluation — the only compatibility judgment in this file. The third
  // argument is passed explicitly so the result never depends on the module's
  // ambient runtime version.
  let result
  try {
    const { evaluatePluginCompatibility } = host
    if (typeof evaluatePluginCompatibility !== 'function') {
      finish(1, 'compat-probe: host boot module does not export evaluatePluginCompatibility')
    }
    result = evaluatePluginCompatibility(manifest, {}, values.dsh)
  } catch (e) {
    finish(1, `compat-probe: host evaluation threw — ${e && e.message ? e.message : e}`)
  }

  // Host return contract (measured): all requirements met → undefined; unmet →
  // { name, version, runtimeVersion, requirements, exempted }. install-ok 分支
  // 打印逻辑不动——manifest.engines.dsh 为 "*" 时自然打出
  // `satisfies engines.dsh *`。reject 判决分支已随负向退场删除（"*" 下永不可达）。
  if (result === undefined) {
    const range = manifest && manifest.engines && typeof manifest.engines === 'object' ? manifest.engines.dsh : '(none)'
    console.log(`compat-probe: install-ok confirmed (dsh ${values.dsh} satisfies engines.dsh ${range})`)
    finish(0)
  }
  finish(2, JSON.stringify(result))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => finish(1, `compat-probe: unexpected failure — ${e && e.message ? e.message : e}`))
}
