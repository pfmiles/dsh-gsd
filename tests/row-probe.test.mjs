// tests/row-probe.test.mjs — 行级探针的静态/纯函数防线（无需安装宿主即可跑）。
//
// 背景（2026-11-27 实测，2026-11-30 行改指后更新）：宿主 preflight 会禁用"该行指向
// 的包 manifest 的 dsh 要求不满足"的行。08.1-01 行改指后（gsd-hooks-bridge 行 name
// = dsh-gsd/bridge）两行受检的都是本包 manifest（engines.dsh:"*"）——曾经"插件装得
// 上、72 技能都在、hooks 却被静默禁用"的缺口（桥行读桥包 exact peer）由 bridge.js
// re-export 闭合。compat-probe 只看插件 manifest，抓不到行级问题；row-probe 补这一
// 层，本文件锁住它的解析与判定口径，让缺口不能靠改探针悄悄复活。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { evaluateRows, parseLine, parseRows } from '../build/lib/row-probe.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PATCH = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')

test('① parseRows：真实 patch 抽出 gsd / gsd-hooks-bridge 两行，顺序稳定', () => {
  const rows = parseRows(PATCH)
  assert.deepEqual(rows, [
    { id: 'gsd', name: 'dsh-gsd' },
    { id: 'gsd-hooks-bridge', name: 'dsh-gsd/bridge' },
  ])
})

test('② evaluateRows：两行都解析到同一本包 manifest 时 ok=true 且零 findings；空 rows 输入不抛异常', () => {
  const rows = parseRows(PATCH)
  // 行改指后桥行按裸名解析到的也是本包 manifest（D-02：两行同一包同一版本）
  const manifests = {
    'dsh-gsd': { name: 'dsh-gsd', version: '1.20.1-2.dsh022' },
    'dsh-gsd/bridge': { name: 'dsh-gsd', version: '1.20.1-2.dsh022' },
  }
  const result = evaluateRows({
    rows,
    resolveManifest: (name) => manifests[name] ?? null,
    evaluate: () => undefined,
    dshVersion: '0.2.2-rc.5',
    expected: { pluginName: 'dsh-gsd', pluginVersion: '1.20.1-2.dsh022' },
  })
  assert.equal(result.ok, true, JSON.stringify(result.findings))
  assert.deepEqual(result.findings, [])

  // edge:empty——空 rows 输入原样返回 ok:true 与零 findings，注入函数不得被调用
  const empty = evaluateRows({
    rows: [],
    resolveManifest: () => { throw new Error('resolveManifest must not be called for empty rows') },
    evaluate: () => { throw new Error('evaluate must not be called for empty rows') },
    dshVersion: '0.2.2-rc.5',
  })
  assert.equal(empty.ok, true)
  assert.deepEqual(empty.findings, [])
})

test('③ evaluateRows：unresolved / incompatible / pin-drift 三类 finding 都被报出', () => {
  const rows = parseRows(PATCH)
  const manifests = {
    'dsh-gsd': { name: 'dsh-gsd', version: '1.20.1-1.dsh022' },
    // 桥行解析回旧桥包（行改指没跟上 profile 快照的形态）：宿主判 incompatible，
    // same-manifest 判 pin-drift（解析到的不是本包）
    'dsh-gsd/bridge': { name: '@deepseek-ai/dsh-hooks-claude-code', version: '0.2.2-rc.1' },
  }
  const result = evaluateRows({
    rows,
    resolveManifest: (name) => manifests[name] ?? null,
    evaluate: (manifest) => (manifest.name === '@deepseek-ai/dsh-hooks-claude-code'
      ? { name: manifest.name, version: manifest.version, runtimeVersion: '0.2.2-rc.5', requirements: { '@deepseek-ai/dsh-agent': '0.2.2-rc.1' } }
      : undefined),
    dshVersion: '0.2.2-rc.5',
    expected: { pluginName: 'dsh-gsd', pluginVersion: '1.20.1-2.dsh022' },
  })
  const codes = result.findings.map((f) => `${f.rowId}:${f.code}`)
  assert.equal(result.ok, false)
  assert.ok(codes.includes('gsd-hooks-bridge:incompatible'), `missing incompatible finding: ${codes}`)
  assert.ok(codes.includes('gsd-hooks-bridge:pin-drift'), `missing bridge pin-drift: ${codes}`)
  assert.ok(codes.includes('gsd:pin-drift'), `missing plugin pin-drift: ${codes}`)
})

test('④ parseLine：版本串 → 三位去点行号，非法串返回空串', () => {
  assert.equal(parseLine('1.20.1-2.dsh022'), '022')
  assert.equal(parseLine('1.20.1-2.dsh021'), '021')
  assert.equal(parseLine('1.20.1-2'), '')
})