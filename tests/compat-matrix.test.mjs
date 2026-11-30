// tests/compat-matrix.test.mjs — 02-01 Task 2 静态防线（VER-03 静态面 + VER-02
// pin 对齐面），08.1-02 整体重写为 D-03 七格 install-ok 形态：workflow 存在性 ① /
// 矩阵格集合恰为 D-03 七格形态 ② / 每格 install-ok 且 tested 值全有格 ③ /
// 选项 A 路径哨兵 ④ / 编排哨兵 ⑤ / check-pins --offline 消费 ⑥ /
// workflow_dispatch inputs 消费面哨兵 ⑦ / 隔离宿主安装与双探针接线守卫 ⑧
// （原 G-1 门句式随 (j) 解析树断言一起退场）/ 行级探针接线 ⑨ /
// WR-06 幽灵轴负向自测 ⑩ / WR-04 同树 tarball 安装形态守卫 ⑪（负向自测内置）。
// 零 YAML 依赖——全字符串/JSON 断言。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { matrixTraceability } from '../build/lib/check-pins.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WF = join(ROOT, '.github', 'workflows', 'compat-matrix.yml')
const PIN = join(ROOT, 'build', 'assets', 'pins.json')

const readWF = () => readFileSync(WF, 'utf8')

// 格行解析（②③ 共用单一真值，不重复扫描）：整行正则抽取
// - { dsh: "...", gsd: "...", expect: install-ok } 严格三元组。expect 只接受
// install-ok——D-03 后矩阵零 reject 格，写回 reject 的格行不匹配本正则 → 不进
// cells → ② 的格数/等值断言红（fail-closed，不是静默放行）。
const CELL_RE = /^\s*-\s*\{\s*dsh:\s*"([^"]+)"\s*,\s*gsd:\s*"([^"]+)"\s*,\s*expect:\s*(install-ok)\s*\}\s*$/
const parseCells = (y) => y.split('\n')
  .map((l) => CELL_RE.exec(l))
  .filter(Boolean)
  .map((m) => ({ dsh: m[1], gsd: m[2], expect: m[3] }))

// ① 存在性：workflow 文件存在且含 name / checkout v7 / setup-node v7。
test('① workflow 存在性与关键引用（compat-matrix / checkout@v7 / setup-node@v7）', () => {
  assert.ok(existsSync(WF), '.github/workflows/compat-matrix.yml missing')
  const y = readWF()
  assert.ok(y.includes('name: compat-matrix'), 'workflow name: compat-matrix missing')
  assert.ok(y.includes('actions/checkout@v7'), 'actions/checkout@v7 missing')
  assert.ok(y.includes('actions/setup-node@v7'), 'actions/setup-node@v7 missing')
})

// ② 矩阵格集合恰为 D-03 七格形态：cells ⊆ pins.matrix 轴乘 ∧ 无重复格 ∧ 序对
//    等值于从 pins 单一真值推导的期望（六个 tested 实测备忘 dsh 值 × matrix.gsd[0]
//    + lines.022.dsh × matrix.gsd[1] 构建管线回归档格）。幽灵格（pins 未声明的
//    实验格）、冗余格（备忘/轴移除后残留）、重复格、1.20.1 vs 1.20.10 子串假匹配
//    均在此失败（Anti-Pattern 4：轴值唯一来源 = pins.json；序对拼接 + 精确等值，
//    不做子串扫描）。
test('② 矩阵格集合恰为 D-03 七格形态（⊆ pins 轴乘、无重复、无幽灵格）', () => {
  const y = readWF()
  const pins = JSON.parse(readFileSync(PIN, 'utf8'))
  const cells = parseCells(y)
  assert.ok(
    Array.isArray(pins.tested) === false && Array.isArray(pins.tested['@deepseek-ai/dsh']) &&
    pins.tested['@deepseek-ai/dsh'].length === 6,
    'pins.tested 实测备忘块缺失或非 6 值（D-03 备忘 schema）',
  )
  const expectedPairs = [
    ...pins.tested['@deepseek-ai/dsh'].map((d) => `${d}\u0000${pins.matrix.gsd[0]}`),
    `${pins.lines['022'].dsh}\u0000${pins.matrix.gsd[1]}`,
  ].sort()
  const actual = cells.map((c) => `${c.dsh}\u0000${c.gsd}`)
  assert.equal(actual.length, 7, `D-03 七格形态失守：解析到 ${actual.length} 格（reject 格行会被 CELL_RE 拒收）`)
  assert.equal(new Set(actual).size, actual.length, `矩阵格出现重复：${JSON.stringify(cells)}`)
  for (const pair of actual) {
    const [d, g] = pair.split('\u0000')
    assert.ok(pins.matrix.dsh.includes(d), `幽灵 dsh 轴值 ${d} 不在 pins.matrix.dsh`)
    assert.ok(pins.matrix.gsd.includes(g), `幽灵 gsd 轴值 ${g} 不在 pins.matrix.gsd`)
  }
  assert.deepEqual(
    actual.sort(),
    expectedPairs,
    `matrix cells 必须恰等于 D-03 七格形态（6 个 tested 值 × ${pins.matrix.gsd[0]} + ${pins.lines['022'].dsh} × ${pins.matrix.gsd[1]} 回归档）——got ${JSON.stringify(cells)}`,
  )
})

// ③ D-03 口径：每格 expect === install-ok（零 reject 格；负向对照只由
//    tests/bridge-gate.test.mjs 的 doctored fixture 承担），且 pins.tested 每个
//    实测备忘 dsh 值恰有对应格（格存在性另由 ② 的精确等值保证，此处做语义双保）。
test('③ 每格 expect === install-ok 且每个 tested dsh 值恰有对应格（D-03 零 reject 格）', () => {
  const y = readWF()
  const pins = JSON.parse(readFileSync(PIN, 'utf8'))
  const cells = parseCells(y)
  assert.ok(cells.length > 0, 'no matrix cells parsed（CELL_RE 拒收非 install-ok 格）')
  for (const c of cells) {
    assert.equal(c.expect, 'install-ok', `cell dsh=${c.dsh} gsd=${c.gsd} 的 expect=${c.expect}（D-03 零 reject 格）`)
  }
  for (const v of pins.tested['@deepseek-ai/dsh']) {
    const matching = cells.filter((c) => c.dsh === v)
    assert.ok(matching.length >= 1, `tested dsh ${v} 无对应矩阵格`)
    for (const c of matching) {
      assert.equal(c.expect, 'install-ok', `tested dsh ${v} 的格 expect=${c.expect}，应为 install-ok`)
    }
  }
})

// ④ 选项 A 路径哨兵：workflow 必须引用 build/lib 工具路径，且不得漂回
//    scripts/ 形式（D-R6——scripts/ 被 gitignore 与 build.mjs 捕获段覆盖）。
test('④ 选项 A 路径哨兵（build/lib 引用存在，scripts/ 反漂移）', () => {
  const y = readWF()
  assert.ok(y.includes('node build/lib/check-pins.mjs --offline'), 'check-pins build/lib step missing')
  assert.ok(y.includes('node build/lib/compat-probe.mjs'), 'compat-probe build/lib step missing')
  assert.ok(!y.includes('scripts/pins.json'), 'scripts/pins.json leaked into workflow (D-R6)')
  assert.ok(!y.includes('scripts/check-pins'), 'scripts/check-pins leaked into workflow (D-R6)')
  assert.ok(!y.includes('scripts/compat-probe'), 'scripts/compat-probe leaked into workflow (D-R6)')
})

// ⑤ 编排哨兵：workflow 内不得出现无隔离的 dsh plugin add（Anti-Pattern 3——
//    profile bootstrap 归 DEV-03/P5，矩阵格只做宿主求值探针）。
test('⑤ 编排哨兵：workflow 内的 dsh plugin add 只允许出现在一次性 DSH_HOME 里（Anti-Pattern 3）', () => {
  // 原意是"矩阵格只做宿主求值探针、不往被测 profile 里装东西"。行级探针需要真装一次，
  // 但必须落在 mktemp 出来的一次性 DSH_HOME（CI_HOME）里——真实 profile 一次都不许碰。
  const commands = readWF()
    .split('\n')
    .filter((l) => !l.trim().startsWith('#'))
    .filter((l) => /dsh\s+plugin\s+.*\badd\b/.test(l))
  for (const line of commands) {
    assert.ok(
      line.includes('DSH_HOME="$CI_HOME"'),
      `dsh plugin add must be isolated to a throwaway DSH_HOME — offending line: '${line.trim()}'`,
    )
  }
})

// ⑥ check-pins 消费（D-R5）：check-pins 进 test 消费、prepack 链未动的落地
//    形态——spawn --offline 全等绿是 pin 对齐的机器防线（离线可跑，无网络依赖）。
test('⑥ check-pins --offline 消费（D-R5：tests 内 spawn，prepack 链不动）', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'build', 'lib', 'check-pins.mjs'), '--offline'], { encoding: 'utf8' })
  assert.equal(r.status, 0, `check-pins --offline failed (exit ${r.status}): ${r.stdout} ${r.stderr}`)
  assert.ok((r.stdout || '').includes('pins: all consistent'), `missing success line: ${r.stdout}`)
})

// ⑦ inputs 消费面哨兵：workflow_dispatch 声明的 dsh/gsd「manual override」必须被
//    真实接线消费——每个 run 步骤的上一行为单行 if: 条件门，同时引用
//    inputs.dsh+matrix.dsh 与 inputs.gsd+matrix.gsd（消费面存在、工作步骤全覆盖；
//    GitHub 语义下 job 级 if: 无 matrix context，故门落在 steps 级）。
test('⑦ workflow_dispatch inputs 消费面哨兵（inputs ∩ matrix 条件门盖住全部 run 步骤）', () => {
  const y = readWF()
  const lines = y.split('\n')
  const isGate = (l) =>
    l.trim().startsWith('if:') &&
    l.includes('inputs.dsh') && l.includes('matrix.dsh') &&
    l.includes('inputs.gsd') && l.includes('matrix.gsd')
  const runIndexes = lines
    .map((l, i) => (/^\s+run:/.test(l) ? i : -1))
    .filter((i) => i >= 0)
  assert.ok(runIndexes.length >= 3, `expected >=3 run steps, found ${runIndexes.length}`)
  for (const i of runIndexes) {
    assert.ok(
      isGate(lines[i - 1]),
      `run step at line ${i + 1} is not gated by an inputs ∩ matrix if: on the previous line — previous: '${(lines[i - 1] || '').trim()}'`,
    )
  }
})

// ⑨ 行级探针接线（2026-11-27 缺口）：workflow 必须调用 build/lib/row-probe.mjs
//    恰 1 条，且调用落在 file:$PWD 真装之后（七格全部 install-ok，旧「install-ok
//    门内」判据随 canonical 门行退场，新判据 = 调用行号 > add 行号）。探针本体
//    单测在 tests/row-probe.test.mjs。
test('⑨ 行级探针接线（build/lib/row-probe.mjs 恰 1 条、file:$PWD 哨兵、调用在 add 之后）', () => {
  const y = readWF()
  const lines = y.split('\n')
  // 安装 spec 必须是 file:（裸目录会走 pnpm 的 link:，不装依赖 → 探针必红）
  assert.ok(y.includes('add "file:$PWD"'), 'row-probe install must use the file: spec')
  assert.ok(!y.includes('add "$PWD"'), 'bare directory add resolves to link: (no dependencies) — use file:$PWD')
  const call = lines
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => l.includes('node build/lib/row-probe.mjs'))
  assert.equal(call.length, 1, `row-probe 调用应恰 1 条，实际 ${call.length} 条`)
  const addIdx = lines.findIndex((l) => l.includes('add "file:$PWD"'))
  assert.ok(addIdx >= 0, 'file:$PWD add 行缺失')
  assert.ok(call[0].i > addIdx, `row-probe 调用必须落在 file:$PWD add 之后（L${call[0].i + 1} <= L${addIdx + 1}）`)
})

// ⑧ 隔离宿主安装与探针接线守卫（D-03 七格 install-ok 形态；G-1 旧门句式随
//    (j) 解析树断言一起退场）：(i) 宿主安装只允许 --prefix "$RUNNER_TEMP/dsh-host-…"
//    隔离目录（无裸 repo 根 npm install … @deepseek-ai/dsh 行）；(ii) 全文零
//    --force 与 --legacy-peer-deps（Pitfall 4 根治：exact peer 只在隔离目录内解析，
//    不抢本仓根）；(iii) compat-probe 与 row-probe 调用各恰 1 条且都带
//    --host "$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}"；(iv) 非注释行 matrix.expect
//    恰出现 1 次（compat-probe --expect 调用行；include 格用字面 expect: install-ok
//    不再走变量）。旧 G-1 守卫防的「未门控 exit 2 弄红 reject 格」在零 reject 格矩阵
//    下不存在，其语义由探针内 hostVersion === --dsh 守卫承接（T-2-03/Pitfall 4）。
test('⑧ 隔离宿主安装与探针接线守卫（零 repo 根安装 / 零 --force / 双 --host / matrix.expect 恰 1）', () => {
  const y = readWF()
  const lines = y.split('\n')
  const codeText = lines.filter((l) => !/^\s*#/.test(l)).join('\n')

  // (i) 宿主安装行必须落在 RUNNER_TEMP 隔离目录（--prefix 前缀锚定），无裸 repo 根安装
  const hostInstalls = lines.filter((l) => /npm\s+install\b/.test(l) && l.includes('@deepseek-ai/dsh'))
  assert.equal(hostInstalls.length, 1, `宿主安装行应恰 1 条，实际 ${hostInstalls.length} 条`)
  for (const l of hostInstalls) {
    assert.ok(
      l.includes('--prefix "$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}"'),
      '宿主安装行必须带 --prefix "$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}" 隔离目录：' + l.trim(),
    )
  }

  // (ii) 全文零 --force / --legacy-peer-deps（Pitfall 4 已由隔离目录安装根治，不得回退）
  assert.ok(!codeText.includes('--force'), 'workflow 出现 --force（Pitfall 4 已由隔离目录安装根治，不得回退）')
  assert.ok(!codeText.includes('--legacy-peer-deps'), 'workflow 出现 --legacy-peer-deps（实测会跳过 host peer 使探测缺件）')

  // (iii) 双探针各恰 1 条，均指向隔离宿主目录
  const compatCalls = lines.filter((l) => l.includes('node build/lib/compat-probe.mjs'))
  assert.equal(compatCalls.length, 1, `compat-probe 调用应恰 1 条，实际 ${compatCalls.length} 条`)
  assert.ok(
    compatCalls[0].includes('--host "$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}"'),
    'compat-probe 调用缺 --host 隔离目录：' + compatCalls[0].trim(),
  )
  const rowCalls = lines.filter((l) => l.includes('node build/lib/row-probe.mjs'))
  assert.equal(rowCalls.length, 1, `row-probe 调用应恰 1 条，实际 ${rowCalls.length} 条`)
  assert.ok(
    rowCalls[0].includes('--host "$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}"'),
    'row-probe 调用缺 --host 隔离目录：' + rowCalls[0].trim(),
  )

  // (iv) 非注释行 matrix.expect 恰 1 次（compat-probe --expect 调用行；include 格用字面 expect: install-ok）
  const expectUses = [...codeText.matchAll(/matrix\.expect/g)].length
  assert.equal(
    expectUses, 1,
    `非注释行里 matrix.expect 应恰出现 1 次（compat-probe --expect 调用行），实际 ${expectUses} 次`,
  )
})

// ⑩ WR-06 矩阵轴回溯的负向自测（plugin-boot ② 纪律：新守卫必须自带负向对照，
//    防止守卫退化成永真）：导出纯函数 matrixTraceability 对注入幽灵轴的 pins
//    判 ok:false 且 ghosts 回显该值；本仓真值 pins 全回溯（ok:true、ghosts 空）。
test('⑩ WR-06 幽灵轴负向自测（matrixTraceability 回显 ghost；本仓真值全回溯）', () => {
  const pins = JSON.parse(readFileSync(PIN, 'utf8'))
  assert.deepEqual(matrixTraceability(pins), { ok: true, ghosts: [] }, '本仓真值 pins 必须全回溯')

  const ghosted = {
    ...pins,
    matrix: { ...pins.matrix, dsh: [...pins.matrix.dsh, '0.9.9-dsh099'] },
  }
  const r = matrixTraceability(ghosted)
  assert.equal(r.ok, false, `注入幽灵轴后应判 ok:false，实际 ${JSON.stringify(r)}`)
  assert.deepEqual(r.ghosts, ['0.9.9-dsh099'], 'ghosts 必须回显未回溯的幽灵轴值')
})

// ⑪ WR-04 同树 tarball 安装形态守卫（WR-03 修复机制此前零机器断言，删一个词组即
//    无红回归）：(i) 宿主 install 行必须含 "$GSD_TGZ" 实参——本包 tarball 与宿主进
//    同一次 npm install、共一棵 node_modules（丢这个词 = 回到 WR-03 原缺口态：
//    plugin-boot ①③ 在 CI 静默 skip、套件逐字全绿，skip ≠ fail）；(ii) 全文必须含
//    pack 步 `npm pack --ignore-scripts --pack-destination "$RUNNER_TEMP"`（防
//    prepack 递归重跑整套测试；产物供 (i) 消费）；(iii) 探针步必须把隔离宿主目录经
//    $GITHUB_ENV 接线为 DSH_INSTALL_DIR（全量测试步 host-gated 用例据此取真身）。
//    守卫本体是纯函数，负向自测按 ⑩ 纪律内置：三种 doctored 工作流文本（丢 tarball
//    实参 / 丢 pack 步 / 丢 DSH_INSTALL_DIR 接线）逐一判红——守卫自身不可退化。
const sameTreeTarballGuard = (y) => {
  const hostInstalls = y.split('\n')
    .filter((l) => /npm\s+install\b/.test(l) && l.includes('@deepseek-ai/dsh'))
  if (hostInstalls.length !== 1) {
    return { ok: false, why: `宿主 install 行应恰 1 条（共树安装唯一入口），实际 ${hostInstalls.length} 条` }
  }
  if (!hostInstalls[0].includes('"$GSD_TGZ"')) {
    return { ok: false, why: '宿主 install 行缺 "$GSD_TGZ" 实参（本包 tarball 未与宿主同一次 install 共树）' }
  }
  if (!y.includes('npm pack --ignore-scripts --pack-destination "$RUNNER_TEMP"')) {
    return { ok: false, why: '缺 pack 步 npm pack --ignore-scripts --pack-destination "$RUNNER_TEMP"' }
  }
  if (!y.includes('echo "DSH_INSTALL_DIR=$RUNNER_TEMP/dsh-host-${{ matrix.dsh }}" >> "$GITHUB_ENV"')) {
    return { ok: false, why: '缺 DSH_INSTALL_DIR 接线行（echo … >> "$GITHUB_ENV"）——全量测试步取不到隔离宿主真身' }
  }
  return { ok: true }
}

test('⑪ WR-04 同树 tarball 安装形态守卫（共树 install + pack --ignore-scripts + DSH_INSTALL_DIR 接线；负向自测内建）', () => {
  // 真文件必须全过：pack → tarball → 同一 install 行共树 → DSH_INSTALL_DIR 接线。
  const real = sameTreeTarballGuard(readWF())
  assert.equal(real.ok, true, `本仓真值 workflow 必须通过同树 tarball 守卫：${real.why}`)

  // 负向 1（WR-04 点名的"无红回归"形态）：删 install 行的 "$GSD_TGZ" 实参 → 判红。
  const noTarballArg = readWF().replace('"$GSD_TGZ"', '')
  const r1 = sameTreeTarballGuard(noTarballArg)
  assert.equal(r1.ok, false, 'doctored：宿主 install 行丢 "$GSD_TGZ" 实参仍须判红')
  assert.match(r1.why, /GSD_TGZ/, `负向 1 文案须点名 GSD_TGZ：${r1.why}`)

  // 负向 2：删 pack 步（--ignore-scripts 形态随之消失）→ 判红。
  const noPack = readWF().split('\n')
    .filter((l) => !/npm pack --ignore-scripts/.test(l))
    .join('\n')
  const r2 = sameTreeTarballGuard(noPack)
  assert.equal(r2.ok, false, 'doctored：删 pack 步仍须判红')
  assert.match(r2.why, /pack --ignore-scripts/, `负向 2 文案须点名 pack 步：${r2.why}`)

  // 负向 3：删 DSH_INSTALL_DIR → $GITHUB_ENV 接线行 → 判红。
  const noWiring = readWF().split('\n')
    .filter((l) => !l.includes('>> "$GITHUB_ENV"'))
    .join('\n')
  const r3 = sameTreeTarballGuard(noWiring)
  assert.equal(r3.ok, false, 'doctored：删 DSH_INSTALL_DIR 接线行仍须判红')
  assert.match(r3.why, /DSH_INSTALL_DIR/, `负向 3 文案须点名 DSH_INSTALL_DIR：${r3.why}`)
})
