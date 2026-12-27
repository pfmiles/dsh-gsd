// tests/version.test.mjs — 版本号方案 <gsd-ver>-<rev> parse/validate/行定位 单测
// （per-commit 秒级反馈回路）。
//
// 六段注册:① 解析正样本(新方案 + 旧形态回归)② 非法判 null(排序病理 + 迁移前旧编码
// + 新方案病理)③④ validateVersion 真值(新方案轴判定 → 分轴:新=matrix.gsd 轴 / 旧=
// LEGACY_RELEASES 白名单)⑤ 白名单宇宙机器门(CHANGELOG 旧形态历史头 == 常量)
// ⑥ resolveLine 负向矩阵(五态契约 + 退化输入全枚举:空串/纯空白/非 string/pins 缺失)。
// parse=文法(双形态持久)、validate=策略(新=轴/旧=白名单)、resolveLine=行定位;
// 单一实现 = build/lib/check-pins.mjs。本测试只消费导出、不复刻正则
// （02-PATTERNS key_link:共享解析真值）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseVersion, validateVersion, LEGACY_RELEASES, resolveLine } from '../build/lib/check-pins.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pins = JSON.parse(readFileSync(join(ROOT, 'build', 'assets', 'pins.json'), 'utf8'))
const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8')

test('① 解析正样本:新方案 <gsd-ver>-<rev> 与旧形态回归', () => {
  assert.deepEqual(parseVersion('1.26.0-1'), { gsd: '1.26.0', rev: 1, line: null })
  assert.deepEqual(parseVersion('1.26.0-2'), { gsd: '1.26.0', rev: 2, line: null })
  assert.deepEqual(parseVersion('1.20.1-1.dsh022'), { gsd: '1.20.1', rev: 1, line: '022' })
  assert.deepEqual(parseVersion('1.20.1-2.dsh022'), { gsd: '1.20.1', rev: 2, line: '022' })
  assert.deepEqual(parseVersion('1.20.2-1.dsh022'), { gsd: '1.20.2', rev: 1, line: '022' })
  assert.deepEqual(parseVersion('1.20.1-1.dsh021'), { gsd: '1.20.1', rev: 1, line: '021' })
})

test('② 非法形态判 null:排序病理编码 + 迁移前旧编码 + 新方案病理', () => {
  // 迁移前旧编码样本:02-02 执行期取自 README 快速开始安装示例
  // `dsh plugin --profile web add dsh-gsd@0.1.0-gsd1.20.1`(修改 README 之前先取串)。
  const invalids = [
    '1.20.1-1-dsh0.2', // 线号带点 = 多 prerelease id(Pitfall 1 排序病理)
    '1.20.1-1-dsh0.2.2', // 线号多点形态
    '1.20.1-1-dsh02', // rev 混进字母 id('-1-dsh02' 型,rev 10 会失序)
    '1.20.1-1.dsh02', // 两位线号(线号非 3 位去点标签)
    '1.20.1-x.dsh022', // rev 非数字
    '1.20.1-.dsh022', // 空 rev
    '1.20.1', // 纯 gsd 无 prerelease
    '0.1.0-gsd1.20.1', // 迁移前旧编码(README L19 现取样本)
    '1.20.1-01.dsh022', // rev 前导零(semver 数字 prerelease id 非法,npm/DSH 宿主拒收)
    '1.20.1-0001.dsh022', // rev 多位前导零
    '1.20.1-0.dsh022', // rev=0(修订号从 1 起)
    '01.20.1-1.dsh022', // gsd-ver 前导零
    '1.26.0', // 新方案缺 rev
    '1.26.0-0', // rev=0(修订号从 1 起)
    '1.26.0-01', // rev 前导零
    '1.26.0-x', // rev 非数字
    '01.2.3-1', // gsd-ver 前导零
  ]
  for (const v of invalids) {
    assert.equal(parseVersion(v), null, `expected null for '${v}'`)
  }
})

test('③ validateVersion 真值:新方案走 matrix.gsd 轴(轴依赖真值由 ④ 全载)', () => {
  assert.equal(pins.lines['021'], undefined, '021 行已退役(build/assets/pins.json 不再含 021 行)')
  assert.equal(validateVersion('1.26.0-1', pins), true, '新方案首版:1.26.0 在 matrix.gsd 轴')
  assert.equal(validateVersion('1.25.0-1', pins), true, '轴第二值:上一发布回归句')
  assert.equal(validateVersion('1.24.0-1.dsh022', pins), true, '回归档白名单应为 true')
  assert.equal(
    validateVersion('1.20.1-1.dsh021', pins),
    false,
    '021 行已退役(行不存在,pins.lines 只剩 022)',
  )
  assert.equal(validateVersion('1.16.0-1.dsh022', pins), false, '1.16.0 不在白名单且不在轴')
  assert.equal(validateVersion('0.1.0-gsd1.20.1', pins), false, '迁移前旧编码不可解析')
})

test('④ validateVersion 分轴真值:新轴判定 / 旧白名单收紧', () => {
  assert.equal(validateVersion('1.26.0-1', pins), true, '新方案首版(1.26.0 在 matrix.gsd 轴)')
  assert.equal(validateVersion('1.25.0-1', pins), true, '轴第二值回归句(上一发布)')
  assert.equal(validateVersion('1.24.0-1.dsh022', pins), true, '白名单 + 回归档')
  assert.equal(validateVersion('1.23.0-1.dsh022', pins), true, '白名单真实发布史')
  assert.equal(validateVersion('1.25.0-1.dsh022', pins), false, '新方案后不存在的组合')
  assert.equal(validateVersion('1.26.0-1.dsh022', pins), false, '新方案后不存在的组合')
  assert.equal(validateVersion('1.20.1-1.dsh021', pins), false, '021 从未发布头')
  assert.equal(validateVersion('1.16.0-1.dsh022', pins), false, '非白名单旧形态')
})

test('⑤ 白名单宇宙机器门:LEGACY_RELEASES == CHANGELOG 旧形态历史头全集', () => {
  const heads = [...changelog.matchAll(/^## \[([^\]]+)\]/gm)].map((m) => m[1])
  const legacyHeads = heads.filter((v) => /\.dsh\d{3}$/.test(v)).sort()
  assert.deepEqual(
    legacyHeads,
    [...LEGACY_RELEASES].sort(),
    'LEGACY_RELEASES 与 CHANGELOG 旧形态历史头失步——同波扩常量',
  )
  for (const v of legacyHeads) {
    assert.notEqual(parseVersion(v), null, `白名单 '${v}' 不可解析`)
    assert.equal(validateVersion(v, pins), true, `白名单 '${v}' 未放行`)
  }
})

test('⑥ resolveLine 负向矩阵:五态契约 + 退化输入全枚举(空串/纯空白/非 string/pins 缺失 → null)', () => {
  const pvNew = { gsd: '1.26.0', rev: 1, line: null }
  const base = { currentLine: '022', lines: { '022': { dsh: 'x' }, '023': { dsh: 'y' } } }
  assert.equal(resolveLine(pvNew, base), '022', '① multi-line+currentLine→放行')
  assert.equal(resolveLine(pvNew, { lines: base.lines }), null, '② currentLine 缺失→fail-closed')
  assert.equal(resolveLine(pvNew, { currentLine: '999', lines: base.lines }), '999', '③ currentLine 悬空→纯函数返回指示键(main() 的 lines[<k>] 缺失才 exit 2)')
  assert.equal(resolveLine({ gsd: '1.24.0', rev: 1, line: '022' }, base), '022', '④ 旧形态直查')
  assert.equal(resolveLine(pvNew, { currentLine: '022', lines: { '022': { dsh: 'x' } } }), '022', '⑤ 单行等价')
  // 退化输入全枚举(VER-02 fail-closed 分支面):空串/纯空白/非 string 一律 null,
  // pins 整体缺失/为 null 也 null——resolveLine 只容「非空 string」键值。
  assert.equal(resolveLine(pvNew, { currentLine: '' }), null, '⑥ currentLine 空串→fail-closed')
  assert.equal(resolveLine(pvNew, { currentLine: '   ' }), null, '⑦ currentLine 纯空白→fail-closed')
  assert.equal(resolveLine(pvNew, { currentLine: 22 }), null, '⑧ currentLine 非 string(数字)→fail-closed')
  assert.equal(resolveLine(pvNew, { currentLine: {} }), null, '⑨ currentLine 非 string(对象)→fail-closed')
  assert.equal(resolveLine(pvNew, undefined), null, '⑩ pins 缺失→fail-closed')
  assert.equal(resolveLine(pvNew, null), null, '⑪ pins 为 null→fail-closed')
  assert.equal(resolveLine({ gsd: '1.24.0', rev: 1, line: '022' }, undefined), '022', '⑫ 旧形态直查零 pins 依赖')
})
