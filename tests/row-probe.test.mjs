// tests/row-probe.test.mjs — 行级探针的静态/纯函数防线（无需安装宿主即可跑）。
//
// 背景（2026-11-27 实测）：宿主 preflight 会禁用"自身 dsh 要求不满足"的行，而
// bundle 自己的 engines.dsh 只管 dsh-gsd 这一行；hooks 桥是另一个包，宿主比对的是
// 它 manifest 里的 exact peer。于是出现"插件装得上、72 技能都在、hooks 却被静默
// 禁用"。compat-probe 只看插件 manifest，抓不到；row-probe 补这一层，本文件则
// 锁住它的解析与判定口径，让缺口不能靠改探针悄悄复活。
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
    { id: 'gsd-hooks-bridge', name: '@deepseek-ai/dsh-hooks-claude-code' },
  ])
})

test('② evaluateRows：两行都可加载时 ok=true 且零 findings', () => {
  const rows = parseRows(PATCH)
  const manifests = {
    'dsh-gsd': { name: 'dsh-gsd', version: '1.20.1-2.dsh022' },
    '@deepseek-ai/dsh-hooks-claude-code': { name: '@deepseek-ai/dsh-hooks-claude-code', version: '0.2.2-rc.5' },
  }
  const result = evaluateRows({
    rows,
    resolveManifest: (name) => manifests[name] ?? null,
    evaluate: () => undefined,
    dshVersion: '0.2.2-rc.5',
    expected: {
      bridge: { '@deepseek-ai/dsh-hooks-claude-code': '0.2.2-rc.5' },
      pluginName: 'dsh-gsd',
      pluginVersion: '1.20.1-2.dsh022',
    },
  })
  assert.equal(result.ok, true, JSON.stringify(result.findings))
  assert.deepEqual(result.findings, [])
})

test('③ evaluateRows：unresolved / incompatible / pin-drift 三类 finding 都被报出', () => {
  const rows = parseRows(PATCH)
  const manifests = {
    'dsh-gsd': { name: 'dsh-gsd', version: '1.20.1-1.dsh022' },
    // 桥解析到旧 rc：既有宿主不兼容，也和 pin 漂移
    '@deepseek-ai/dsh-hooks-claude-code': { name: '@deepseek-ai/dsh-hooks-claude-code', version: '0.2.2-rc.1' },
  }
  const result = evaluateRows({
    rows,
    resolveManifest: (name) => manifests[name] ?? null,
    evaluate: (manifest) => (manifest.version === '0.2.2-rc.1'
      ? { name: manifest.name, version: manifest.version, runtimeVersion: '0.2.2-rc.5', requirements: { '@deepseek-ai/dsh-agent': '0.2.2-rc.1' } }
      : undefined),
    dshVersion: '0.2.2-rc.5',
    expected: {
      bridge: { '@deepseek-ai/dsh-hooks-claude-code': '0.2.2-rc.5' },
      pluginName: 'dsh-gsd',
      pluginVersion: '1.20.1-2.dsh022',
    },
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