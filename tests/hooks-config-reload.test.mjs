// tests/hooks-config-reload.test.mjs — DSH PostToolUse 配置热重载适配器的 8 条纯 stdin
// 用例（11-02 Task 1）：目标守卫 / 静默面 / 失败文本 / envelope / stdin 停滞 / 异常路径
// 的全覆盖，零宿主依赖（不需要 DSH_UAT_LIVE / 凭据 / 会话，只需要 node + 构建产物）。
//
// 被测对象 = 构建产物 `hooks/dsh-config-reload.cjs`（OQ1 裁定：测「船的是哪份」；
// canonical 与产物间的字节等值归 tests/build-smoke.test.mjs ⑩，本文件不重复断言）。
// skip-if-unbuilt 纪律沿 uat-harness:876-895 血缘：仅当产物缺失才 skip，且诊断文案
// 点名 `node build.mjs`（hooks/ 是 gitignored 构建树）；宿主缺场之外的任何加载失败
// 必须由断言自己红（bridge-gate:40-49 形态），不得吞成假绿。
//
// 全矩阵 exit-0 纪律（CFG-03）：八条用例**每一条**的首断言都是
// `assert.equal(r.status, 0)` —— 目标命中 / 非目标 / 跨目录同名 / 坏 JSON / ENOENT /
// envelope / stdin 停滞 / 异常（EISDIR）一律 exit 0，绝不 exit 2（桥的
// BLOCKING_EXIT_CODE 会把整场会话变成 post-tool block）。
//
// 注册数守恒（SCI-3 同波锁）：本文件恰 8 条顶层注册，与 BUILD.md:16 的 89→97 旋转
// 同波落地 —— docs-consistency ⑯ 的逐文件顶层注册行计数把两者钉死：多写一条、少写
// 一条（或 BUILD.md 不转 97）都会让全量套件红。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// 被测面 = 构建产物（OQ1）：存在即跑、缺失才 skip（诊断点名构建命令）。
const ADAPTER = join(ROOT, 'hooks', 'dsh-config-reload.cjs')

const out = (r) => JSON.stringify({ status: r.status, stdout: r.stdout, stderr: (r.stderr || '').slice(0, 200) })

// skip-if-unbuilt（WR-02 / uat-harness:876-895 血缘）：只有 hooks/ 产物缺失才 skip，
// 且诊断文案点名构建命令；产物在场而加载失败、或任何其它门缺场，都由断言自己红。
const needsBuilt = (t) => {
  if (!existsSync(ADAPTER)) {
    t.skip('hooks/dsh-config-reload.cjs missing — run `node build.mjs` before the hook cases (hooks/ is gitignored)')
    return true
  }
  return false
}

// 合成 stdin payload：与桥实测同形（uat-harness:898-902 + 11-RESEARCH §A）——
// tool_input 带 DSH write|edit 的 file_path，顶层带会话 cwd。
const run = (filePath, cwd) => spawnSync('node', [ADAPTER], {
  cwd: ROOT,
  encoding: 'utf8',
  input: JSON.stringify({ tool_name: 'edit', tool_input: { file_path: filePath }, tool_response: 'ok', cwd }),
})

// 一次性判据目录：mkdtemp + 铺 .planning/ 骨架（config.json 由各用例自行决定铺不铺），
// finally 清理 —— 真实 ~/.dsh 与仓内 .planning 零触碰。
const fixture = () => {
  const tmp = mkdtempSync(join(tmpdir(), 'gsd-config-reload-'))
  mkdirSync(join(tmp, '.planning'), { recursive: true })
  return tmp
}

test('① 目标命中：<cwd>/.planning/config.json 编辑 → exit 0 + PostToolUse envelope + 摘要行', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    writeFileSync(join(tmp, '.planning', 'config.json'), JSON.stringify({ runtime: 'standard', mode: 'plan', hooks: { tdd_mode: true } }))
    const r = run(join(tmp, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `target hit must exit 0: ${out(r)}`)
    const hso = JSON.parse(r.stdout).hookSpecificOutput
    assert.equal(hso.hookEventName, 'PostToolUse', out(r))
    assert.match(hso.additionalContext, /GSD config reloaded/)
    assert.ok(hso.additionalContext.includes('  runtime: standard'), hso.additionalContext)
    assert.ok(hso.additionalContext.includes('  mode: plan'), hso.additionalContext)
    assert.ok(hso.additionalContext.includes('  hooks: { tdd_mode=true }'), hso.additionalContext)
    // IN-03（并入本 test、不新增顶层注册）：相对 file_path 以 payload cwd 为基准
    // 解析（本进程 cwd = ROOT ≠ payload cwd = tmp——旧实现 path.resolve(filePath)
    // 会按 ROOT 解析、不命中,静默落空）。命中判据两者必同基。
    const rel = run('.planning/config.json', tmp)
    assert.equal(rel.status, 0, `relative file_path must exit 0: ${out(rel)}`)
    assert.equal(JSON.parse(rel.stdout).hookSpecificOutput.hookEventName, 'PostToolUse', out(rel))
    assert.ok(
      JSON.parse(rel.stdout).hookSpecificOutput.additionalContext.includes('  runtime: standard'),
      `relative file_path must resolve against payload cwd and read the fixture config: ${out(rel)}`,
    )
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('② 非目标静默：file_path 指向 README.md → exit 0 且零字节输出', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    const r = run(join(tmp, 'README.md'), tmp)
    assert.equal(r.status, 0, `non-target must exit 0: ${out(r)}`)
    assert.equal(r.stdout, '', `non-target must be silent, got: ${r.stdout}`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('③ 跨目录同名校验：另一目录的 config.json 同名不得误命中 → exit 0 静默', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  const other = mkdtempSync(join(tmpdir(), 'gsd-config-reload-other-'))
  try {
    mkdirSync(join(other, '.planning'), { recursive: true })
    writeFileSync(join(other, '.planning', 'config.json'), JSON.stringify({ runtime: 'other' }))
    const r = run(join(other, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `cross-dir same-name must exit 0: ${out(r)}`)
    assert.equal(r.stdout, '', `cross-dir same-name must be silent, got: ${r.stdout}`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
    rmSync(other, { recursive: true, force: true })
  }
})

test('④ 坏 JSON：envelope + 锁定文本 could not be parsed → exit 0', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    writeFileSync(join(tmp, '.planning', 'config.json'), '{ definitely not json')
    const r = run(join(tmp, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `bad JSON must exit 0: ${out(r)}`)
    const hso = JSON.parse(r.stdout).hookSpecificOutput
    assert.equal(hso.hookEventName, 'PostToolUse', out(r))
    assert.ok(hso.additionalContext.includes('could not be parsed'), hso.additionalContext)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('⑤ ENOENT：envelope + 锁定文本 deleted, falling back to defaults → exit 0', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    // config.json 不铺（.planning/ 目录骨架在）——readConfigFileBounded 抛 ENOENT。
    const r = run(join(tmp, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `ENOENT must exit 0: ${out(r)}`)
    const hso = JSON.parse(r.stdout).hookSpecificOutput
    assert.equal(hso.hookEventName, 'PostToolUse', out(r))
    assert.ok(hso.additionalContext.includes('deleted, falling back to defaults'), hso.additionalContext)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('⑥ envelope 字段：keys 恰为 [hookSpecificOutput]、事件名 PostToolUse、零 FileChanged 子串', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    writeFileSync(join(tmp, '.planning', 'config.json'), JSON.stringify({ runtime: 'standard' }))
    const r = run(join(tmp, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `envelope case must exit 0: ${out(r)}`)
    const parsed = JSON.parse(r.stdout)
    assert.deepEqual(Object.keys(parsed), ['hookSpecificOutput'], out(r))
    assert.equal(parsed.hookSpecificOutput.hookEventName, 'PostToolUse', out(r))
    assert.equal(typeof parsed.hookSpecificOutput.additionalContext, 'string', out(r))
    // 桥契约驻场守卫：hookEventName 异名（FileChanged）时桥整块丢弃 additionalContext
    // —— 输出里绝不允许出现该子串（SCI-6）。
    assert.ok(!JSON.stringify(parsed).includes('FileChanged'), JSON.stringify(parsed))
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('⑦ stdin 停滞：不关 stdin + env 覆盖 800ms → 自灭 exit 0、零输出、<2s', async (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    writeFileSync(join(tmp, '.planning', 'config.json'), JSON.stringify({ runtime: 'standard' }))
    const child = spawn('node', [ADAPTER], {
      cwd: ROOT,
      env: { ...process.env, GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS: '800' },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    // 兜底杀掉被改坏守卫时的孤儿进程：5s 远大于 800ms 覆盖 + <2s 断言窗。
    const killer = setTimeout(() => child.kill('SIGKILL'), 5000)
    const started = Date.now()
    // 先写半个 payload 制造真实停滞态，然后**保持 stdin 打开**（绝不 end()）。
    child.stdin.write('{"tool_name": "edi')
    let stdout = ''
    child.stdout.on('data', (chunk) => { stdout += chunk })
    const { code } = await new Promise((resolvePromise, reject) => {
      child.on('error', (err) => { clearTimeout(killer); reject(err) })
      child.on('close', (closeCode) => { clearTimeout(killer); resolvePromise({ code: closeCode }) })
    })
    const elapsed = Date.now() - started
    assert.equal(code, 0, `stalled stdin must self-terminate exit 0, got code ${code}`)
    assert.equal(stdout, '', `stalled stdin must be silent, got: ${stdout}`)
    // <2s 本身就是 env 覆盖生效的证明：默认 8000ms 不可能在 2s 内收束。
    assert.ok(elapsed < 2000, `elapsed ${elapsed}ms — the 800ms env override did not land (default 8000 cannot finish <2s)`)
    // 边界注入（WR-02，并入本 test、不新增顶层注册）：负值 / 超大值 / NaN / -Infinity
    // 一律钳制回落 8000——stdin 正常闭合时摘要照常产出、stderr 零字节。旧解析
    // `Number(...) || 8000` 会把负值/超大值透传进 setTimeout：计时器 1ms 自灭 +
    // TimeoutNegative/OverflowWarning 打上 stderr，功能静默全灭且破坏「stderr stays
    // silent」纪律；stderr 与摘要两条断言正是那条回归的判据。
    for (const bad of ['-1', '99999999999999', 'NaN', '-Infinity']) {
      const r = spawnSync('node', [ADAPTER], {
        cwd: ROOT,
        encoding: 'utf8',
        env: { ...process.env, GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS: bad },
        input: JSON.stringify({ tool_name: 'edit', tool_input: { file_path: join(tmp, '.planning', 'config.json') }, tool_response: 'ok', cwd: tmp }),
      })
      assert.equal(r.status, 0, `timeout env ${bad} must exit 0: ${out(r)}`)
      assert.equal(r.stderr, '', `timeout env ${bad} must keep stderr silent: ${r.stderr}`)
      assert.ok(
        JSON.parse(r.stdout).hookSpecificOutput.additionalContext.includes('GSD config reloaded'),
        `timeout env ${bad} must fall back to 8000 so the summary still lands: ${out(r)}`,
      )
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('⑧ 异常 exit 0：config.json 位置是目录（EISDIR）→ throw 面静默零输出', (t) => {
  if (needsBuilt(t)) return
  const tmp = fixture()
  try {
    // .planning/config.json 是目录 → readConfigFileBounded 抛 EISDIR（与 FIFO/ENXIO
    // 同属「非普通文件」throw 面，跨平台替代）→ 锁定口径「其余不可读静默零输出」。
    mkdirSync(join(tmp, '.planning', 'config.json'))
    const r = run(join(tmp, '.planning', 'config.json'), tmp)
    assert.equal(r.status, 0, `exceptional path must exit 0: ${out(r)}`)
    assert.equal(r.stdout, '', `exceptional path must be silent, got: ${r.stdout}`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})
