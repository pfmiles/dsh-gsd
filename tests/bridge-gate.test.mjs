// tests/bridge-gate.test.mjs — D-03 负向机制回归的宿主真值落点（host-gated 专用，
// 与 plugin-boot.test.mjs 同角色）。
//
// 08.1-02 起矩阵七格全部 install-ok、「本包会拒绝」不再成立；负向对照只在这里：
//   ① 真值表——本包 manifest（engines.dsh:"*"）在 tested 六值 + 抽查值上求值恒
//     undefined，用宿主编译的 semver 复证 PKG-02（host 代码即真值，绝不自写 semver 数学）；
//   ② doctored fixture——无 engines.dsh 且 exact dsh peer 未满足的行仍被宿主判
//     incompatible（证明闸门对无 engines 的行仍有牙齿，机制回归）。
// host 装载失败（ERR_MODULE_NOT_FOUND）才 skip，其余错误必须 rethrow（PATTERNS §2
// Analog A 纪律）。宿主定位沿用 row-probe 的 hostCandidates 形态：优先
// DSH_INSTALL_DIR（CI 隔离目录安装后经 $GITHUB_ENV 传递），回退 repo node_modules。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { evaluateRows } from '../build/lib/row-probe.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 宿主候选（与 build/lib/row-probe.mjs hostCandidates 同形态）：--host/DSH_INSTALL_DIR
// 显式隔离目录优先（CI 形态，隔离树内取 hoisting 顶部层 + @deepseek-ai/dsh 嵌套层
// 两级——dsh<rc.5 系同树 co-install 时 npm 会把 boot 重嵌套进 dsh/node_modules），
// 回退 repo node_modules 同级两级 hoisting。
function hostCandidates() {
  const list = []
  const install = (process.env.DSH_INSTALL_DIR || '').trim()
  if (install !== '') {
    list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
    list.push(join(install, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
  }
  list.push(join(ROOT, 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
  list.push(join(ROOT, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js'))
  return list
}

// 只放行「宿主不在场」：任一候选以非 ERR_MODULE_NOT_FOUND 失败（宿主存在但损坏、
// 半装树）都 rethrow——本文件是负向机制回归的真值落点，不能静默装绿。
async function loadHost(t) {
  // WR-04（评审修复）：只放行「宿主文件不在场」→ skip。文件在场但 import 失败的
  // 形态（含传递依赖缺件时同样抛 ERR_MODULE_NOT_FOUND 的「文件在、树坏」）必须
  // rethrow——它们是本文件要抓的真值路径，不能静默装绿。
  for (const candidate of hostCandidates()) {
    if (!existsSync(candidate)) continue
    return await import(pathToFileURL(candidate).href)
  }
  return t.skip('host boot (@deepseek-ai/dsh-app-boot) not installed — run after npm install @deepseek-ai/dsh or in CI')
}

test('① 真值表：本包 manifest 在 tested 六值 + 抽查值上全 undefined（PKG-02 宿主复证）', async (t) => {
  const host = await loadHost(t)
  if (!host) return
  const { evaluatePluginCompatibility } = host
  if (typeof evaluatePluginCompatibility !== 'function') {
    throw new Error('host boot module does not export evaluatePluginCompatibility')
  }
  const manifest = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  for (const v of [
    '0.2.2-rc.1',
    '0.2.2-rc.2',
    '0.2.2-rc.3',
    '0.2.2-rc.4',
    '0.2.2-rc.5',
    '0.2.1-rc.5',
    '0.2.3-alpha.3',
    '0.3.0',
  ]) {
    assert.equal(
      evaluatePluginCompatibility(manifest, {}, v),
      undefined,
      `dsh ${v} 应返回 undefined（engines.dsh "*" 恒真）`,
    )
  }
})

test('② fixture 负向：无 engines 的行仍被判 incompatible（机制回归）', async (t) => {
  const host = await loadHost(t)
  if (!host) return
  const fixtureManifest = {
    name: 'dsn-fixture-bridge', version: '0.0.0',
    // 无 engines.dsh；exact peer 故意不等于被测 dsh 版本
    peerDependencies: { '@deepseek-ai/dsh-agent': '0.2.0' },
  }
  const result = evaluateRows({
    rows: [{ id: 'fixture-bridge', name: 'dsn-fixture-bridge' }],
    resolveManifest: () => fixtureManifest,
    evaluate: host.evaluatePluginCompatibility, // 真闸
    dshVersion: '0.2.2-rc.5',
  })
  // 负向自测：不断 ok 布尔（守卫不能退化成恒真），断 finding 码与 peer 键
  assert.ok(
    result.findings.some((f) => f.code === 'incompatible'),
    `expected an incompatible finding, got: ${JSON.stringify(result.findings)}`,
  )
  assert.match(JSON.stringify(result.findings), /@deepseek-ai\/dsh-agent/)
})
