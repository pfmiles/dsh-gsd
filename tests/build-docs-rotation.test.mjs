// tests/build-docs-rotation.test.mjs — BUILD.md 版本锚行旋转契约的持久守卫
// （phase 10 validate 追加：10-02 Task 2 的五道门机器化，执行期 inline gate
// 沉淀为自动化测试）。
//
// 覆盖 UPG-01（构建契约文档面）与 UPG-03（文档联动面）：
// ① 旋转计数：'1.23.0' 锚行零残留、'1.24.0' 锚 ≥ 11；
// ② :26 成功形态逐字（76 trees / N files / 72 total）+ gates 行在位；
// ③ canonical 表四锚：sha1 / sha512 / 2026-12-02 / 回滚命令；
// ④ 历史回归文档保留：'1.20.1' 字样仍在（回归档叙事不可顺手动）；
// ⑤ :16 活体计数行 '预期 89' 活体令牌与 prepack/test 的 '--test-concurrency=1' 令牌未被动。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BUILD = readFileSync(join(ROOT, 'BUILD.md'), 'utf8')
const LINES = BUILD.split('\n')

const count = (hay, needle) => {
  let n = 0
  let pos = 0
  while ((pos = hay.indexOf(needle, pos)) !== -1) {
    n += 1
    pos += needle.length
  }
  return n
}

test('① 旋转计数：1.23.0 锚零残留、1.24.0 锚 ≥ 11', () => {
  assert.equal(count(BUILD, '1.23.0'), 0, '1.23.0 anchors must be fully rotated out of BUILD.md')
  assert.ok(count(BUILD, '1.24.0') >= 11, '1.24.0 anchors too few (want >= 11)')
})

test('② :26 成功形态逐字：76 trees / N files / 72 total + gates 行', () => {
  assert.match(
    BUILD,
    /fetched @opengsd\/gsd-core@1\.24\.0, copied 76 trees, rewrote paths in \d+ files, injected notes into 72 skills \(72 total\)/,
    ':26 success form wrong (76/72 invariants or version drifted)',
  )
  assert.ok(BUILD.includes('gates: all passed (A/B/C)'), ':26 gate evidence line missing')
})

test('③ canonical 表四锚：sha1 / sha512 / 日期 / 回滚命令', () => {
  assert.ok(BUILD.includes('468084a01814a4e41702df73e63a5506a64dd146'), 'canonical table lacks 1.24.0 shasum')
  assert.ok(
    BUILD.includes('sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw=='),
    'canonical table lacks 1.24.0 integrity',
  )
  assert.ok(BUILD.includes('2026-12-02'), 'canonical table date not corrected to 2026-12-02')
  assert.ok(BUILD.includes('dsh-gsd@1.24.0-1.dsh022'), 'rollback example not rotated to dsh-gsd@1.24.0-1.dsh022')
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
  assert.ok(line16.includes('预期 89'), ":16 live-count line lost its '预期 89' live-count token (77 was the pre-rotation count; the historical 回填原为 70/7@77 note is prose, not the live count)")
  assert.ok(count(BUILD, '--test-concurrency=1') >= 2, 'prepack/test --test-concurrency=1 tokens were touched')
})
