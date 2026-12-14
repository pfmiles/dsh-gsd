// tests/build-docs-rotation.test.mjs — BUILD.md 版本锚行旋转契约的持久守卫
// （phase 10 validate 追加：10-02 Task 2 的五道门机器化，执行期 inline gate
// 沉淀为自动化测试）。
//
// 覆盖 UPG-01（构建契约文档面）与 UPG-03（文档联动面）：
// ① 旋转计数：'1.24.0' 恰 1 且恰为回滚示例全字面（回滚档携带上一引擎版本号是
// IN-01 既定口径——14-01/14-02 FL-07 守卫旋转）、'1.25.0' 锚 ≥ 11；
// ② :29 成功形态逐字（77 trees / N files / 73 total，N 与 CHANGELOG 当前条目
// 「路径改写面 X → Y 个文件」的 Y 机械联动，\d+ 任意放行已关闭）+ gates 行在位；
// ③ canonical 表四锚：sha1 / sha512 / 2026-12-14 / 回滚命令；
// ④ 历史回归文档保留：'1.20.1' 字样仍在（回归档叙事不可顺手动）；
// ⑤ :16 活体计数行 '预期 102' 活体令牌与 prepack/test 的 '--test-concurrency=1' 令牌未被动。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BUILD = readFileSync(join(ROOT, 'BUILD.md'), 'utf8')
const LINES = BUILD.split('\n')
const CHANGELOG = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8')
const BUILD_MJS = readFileSync(join(ROOT, 'build.mjs'), 'utf8')
// IN-03（10-REVIEW）：改写文件数（本版 298）的真值 = build.mjs ⑥ 每轮实算 counter，
// 静态侧无法离线重算（产物树 gitignored）。声明值锚在 CHANGELOG 当前条目
// 「路径改写面 X → Y 个文件」的 Y（新条目永远在最上，首个匹配即当前条目）；② 据此
// 要求 BUILD.md 成功形态逐字同 Y，防两处文档互漂。真实 counter 的最终对账在
// tests/build-smoke.test.mjs ①′（real build 输出 N === BUILD.md 声明 N）。
const REWRITE_RANGE = /路径改写面 (\d+) → (\d+) 个文件/.exec(CHANGELOG)

const count = (hay, needle) => {
  let n = 0
  let pos = 0
  while ((pos = hay.indexOf(needle, pos)) !== -1) {
    n += 1
    pos += needle.length
  }
  return n
}

test('① 旋转计数：1.24.0 恰 1 且恰为回滚全字面、1.25.0 锚 ≥ 11', () => {
  assert.equal(count(BUILD, '1.24.0-1.dsh022'), 1, 'rollback example must be exactly 1.24.0-1.dsh022')
  assert.equal(count(BUILD, '1.24.0'), 1, '1.24.0 may appear only as the rollback literal')
  assert.ok(count(BUILD, '1.25.0') >= 11, '1.25.0 anchors too few (want >= 11)')
})

test('② :29 成功形态逐字：77 trees / N files / 73 total + gates 行（N 与 CHANGELOG 路径改写面联动）', () => {
  assert.ok(
    REWRITE_RANGE,
    'CHANGELOG.md 当前条目缺「路径改写面 X → Y 个文件」声明（改写文件数的声明真源已丢失）',
  )
  const declared = REWRITE_RANGE[2]
  const form = new RegExp(
    'fetched @opengsd/gsd-core@1\\.25\\.0, copied 77 trees, rewrote paths in '
      + declared + ' files, injected notes into 73 skills \\(73 total\\)',
  )
  assert.match(
    BUILD,
    form,
    `:29 success form wrong (77/73 invariants or version drifted) — rewrite count must equal the CHANGELOG 路径改写面 declaration (Y=${declared}); \\d+ non-committal matching is closed (IN-03)`,
  )
  assert.ok(BUILD.includes('gates: all passed (A/B/C)'), ':29 gate evidence line missing')
  // 观测通道必须在场：文档声明的 N 唯二来源 = 真实构建输出（build-smoke ①′ 对账）与
  // 本模板；模板里的 counter 若被删，数字就变成无人可核的散文。
  assert.ok(
    BUILD_MJS.includes('rewrote paths in ${counters.rewritten} files'),
    'build.mjs success template lost its rewrite counter — BUILD.md/CHANGELOG rewrite counts have no observable channel',
  )
})

test('③ canonical 表四锚：sha1 / sha512 / 日期 / 回滚命令', () => {
  assert.ok(BUILD.includes('8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937'), 'canonical table lacks 1.25.0 shasum')
  assert.ok(
    BUILD.includes('sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ=='),
    'canonical table lacks 1.25.0 integrity',
  )
  assert.ok(BUILD.includes('2026-12-14'), 'canonical table date not corrected to 2026-12-14')
  assert.ok(BUILD.includes('dsh-gsd@1.25.0-1'), 'upgrade example not rotated to dsh-gsd@1.25.0-1')
})

test('④ 历史回归文档保留：1.20.1 交叉核对叙事仍在本（勿动行）', () => {
  assert.ok(count(BUILD, '1.20.1') >= 1, 'historical 1.20.1 cross-check narrative must survive rotation')
})

test('⑤ :16 活体计数行与 concurrency 令牌未被动（勿动清单守卫）', () => {
  const line16 = (LINES[15] ?? '').trim()
  const live = line16.startsWith('# 每波可重跑测试')
  if (!live) {
    // :16 行号按内容锚定——锚本身被移动也显形为红，防止静默漂移
    assert.ok(false, ':16 live-count line moved away (content anchor `# 每波可重跑测试` not found on line 16)')
  }
  // IN-01（10-REVIEW）：旧锚 '77' 在 77→89 旋转后只剩历史注记「回填原为 70/7@77」一处，
  // 守着的是流水账文字而非活体计数——某人裁剪那句历史注记会假红。改为对活体计数令牌
  // 「预期 89」的显式锚（与 docs-consistency ⑯ 同口径：⑯ 从 tests/*.test.mjs 注册行总数
  // 实算 89 并断言与 BUILD.md:16 相等，本锚只守行级令牌在位与行号不漂）。计数变更时
  // 旋转本锚随 BUILD.md:16 一起换（旋转即编辑测试的既有纪律）。
  assert.ok(line16.includes('预期 102'), ":16 live-count line lost its live-count token (97 was the pre-㉒㉓-anchor count; the historical 回填原为 70/7@77 note is prose, not the live count)")
  assert.ok(count(BUILD, '--test-concurrency=1') >= 2, 'prepack/test --test-concurrency=1 tokens were touched')
})
