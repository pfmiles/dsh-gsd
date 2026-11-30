// tests/plugin-boot.test.mjs — 启动期契约回归（不需要真起服务）。
//
// 2026-11-27 真机 boot 抓到：`ctx.effect` 的生成器里 yield 了一个 Promise（动态
// import），cordis 判 `TypeError: Invalid effect`，整个 `gsd` row 直接失败 —— 72 个
// 技能全丢，而单测全绿。本文件用 cordis 的契约镜像在测试期复现那条规则：
//   · effect 回调返回 function / null → ok
//   · 返回 Promise → Invalid effect
//   · 返回 iterator 时，yield 的每个值必须 function / null
//
// 依赖宿主包（@deepseek-ai/dsh-skill-filesystem / @deepseek-ai/dsh-tools）：宿主
// 候选与 tests/bridge-gate.test.mjs 的 loadHost 同形（08.1-REVIEW WR-03）——优先
// DSH_INSTALL_DIR 里的已装本包真身（CI 隔离目录里本包以 pack tarball 与宿主同一
// 次 npm install，依赖与两条 peer 同树解析），回退仓库检出形态（仓库 node_modules
// 装有宿主包时可用）；全部候选都解析不到宿主才 skip，其余错误必须 rethrow
// （PATTERNS §2 Analog A 纪律）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { budgetReport, SOURCES } from '../context-budget.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 本包真身候选（与 tests/bridge-gate.test.mjs loadHost 同形态）：CI 里本包以 pack
// tarball 与宿主同一次 npm install（compat-matrix.yml 探针步），DSH_INSTALL_DIR/
// node_modules/dsh-gsd/<file> 就是可直装真身——其 import 的宿主包在同一棵树上
// 解析；回退仓库检出形态（repo node_modules 装有宿主包时可用，无则同样以
// ERR_MODULE_NOT_FOUND 落空）。全部候选落空才 skip，其余错误（宿主存在但损坏）
// 一律 rethrow，不静默装绿。
async function importPluginEntry(t, relative) {
  const installed = (process.env.DSH_INSTALL_DIR || '').trim()
  const entries = [
    ...(installed !== '' ? [join(installed, 'node_modules', 'dsh-gsd', relative)] : []),
    join(ROOT, relative),
  ]
  for (const entry of entries) {
    try {
      return await import(pathToFileURL(entry).href)
    } catch (error) {
      const absent = error && error.code === 'ERR_MODULE_NOT_FOUND'
      if (!absent) throw error
    }
  }
  return t.skip('host packages (@deepseek-ai/dsh-*) are not installed — neither via DSH_INSTALL_DIR nor in this checkout')
}

// 宿主 tools 候选：先按 DSH_INSTALL_DIR 里已装本包的解析树取 @deepseek-ai/dsh-tools
// （resolve 从该树向上走，CI 形态即隔离宿主树），resolve 不到落空后回退仓库裸名
// import（仓库 node_modules 装有宿主包时的本地形态）。
async function importHostTools(t) {
  const installed = (process.env.DSH_INSTALL_DIR || '').trim()
  if (installed !== '') {
    const req = createRequire(join(installed, 'node_modules', 'dsh-gsd', 'package.json'))
    try {
      return await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-tools')).href)
    } catch (error) {
      if (!(error && error.code === 'ERR_MODULE_NOT_FOUND')) throw error
    }
  }
  try {
    return await import('@deepseek-ai/dsh-tools')
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return t.skip('host packages (@deepseek-ai/dsh-*) are not installed — neither via DSH_INSTALL_DIR nor in this checkout')
    }
    throw error
  }
}

function cordisEffect(fn, label) {
  const effect = fn()
  if (typeof effect === 'function' || effect === null || effect === undefined) return effect
  if (typeof effect.then === 'function') throw new TypeError(`Invalid effect (promise returned) in ${label}`)
  if (typeof effect[Symbol.iterator] === 'function') {
    const iter = effect[Symbol.iterator]()
    while (true) {
      const step = iter.next()
      if (step.value !== null && step.value !== undefined && typeof step.value !== 'function') {
        throw new TypeError(`Invalid effect (yielded ${typeof step.value}) in ${label}`)
      }
      if (step.done) return undefined
    }
  }
  throw new TypeError(`Invalid effect in ${label}`)
}

test('① index.js apply 在 cordis effect 契约下不抛（skills 与 tool 两处 effect 都合规）', async (t) => {
  const mod = await importPluginEntry(t, 'index.js')
  if (!mod) return

  const registered = []
  const warnings = []
  const ctx = {
    logger: { info: () => {}, warn: (line) => warnings.push(String(line)) },
    effect: (fn, label) => cordisEffect(fn, label ?? 'anonymous'),
    skills: { registerProvider: () => { registered.push('skills-provider'); return () => {} } },
    tools: { register: (definition) => { registered.push(definition.name); return () => {} } },
    get: () => undefined,
  }

  assert.doesNotThrow(() => mod.apply(ctx, {}), 'apply() must stay inside the cordis effect contract')
  // 动态 import 的落点：本机解析不到 @deepseek-ai/dsh-tools 时只 warn，不抛
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.ok(registered.includes('skills-provider'), 'the skill provider must still be registered')
  assert.ok(warnings.every((w) => w.includes('read_context_budget') || w.includes('context budget')), `unexpected warnings: ${warnings.join(' | ')}`)
})

test('② 契约镜像自身可判定（防止本文件的守卫退化成永真）', () => {
  assert.throws(() => cordisEffect(function* () { yield Promise.resolve() }, 'promise-yield'), /Invalid effect/)
  assert.throws(() => cordisEffect(function* () { yield { a: 1 } }, 'object-yield'), /Invalid effect/)
  assert.doesNotThrow(() => cordisEffect(function* () { yield () => {} }, 'disposer-yield'))
  assert.doesNotThrow(() => cordisEffect(() => () => {}, 'plain-function'))
  assert.doesNotThrow(() => cordisEffect(() => undefined, 'null'))
})

test('③ OUTPUT_SCHEMA 经宿主方言编译：真实降级/可用返回值过 validateJsonSchemaValue，漏 source 负向对照被拒', async (t) => {
  const toolsMod = await importHostTools(t)
  const schemaMod = await importPluginEntry(t, 'context-budget-tool.js')
  if (!toolsMod || !schemaMod) return
  const { valueSchemaSpecToJsonSchema, validateJsonSchemaValue } = toolsMod
  const { OUTPUT_SCHEMA } = schemaMod

  // (b) 方言正例：required: true 写在属性对象里 → 编译成顶层 required 数组；
  //     enum 逐字等于 SOURCES（单一真源，不写第二份字面量）。
  const compiled = valueSchemaSpecToJsonSchema(OUTPUT_SCHEMA)
  assert.ok(compiled.required.includes('available'), `compiled.required must include available: ${JSON.stringify(compiled.required)}`)
  assert.ok(compiled.required.includes('level'), `compiled.required must include level: ${JSON.stringify(compiled.required)}`)
  assert.ok(compiled.required.includes('source'), `compiled.required must include source: ${JSON.stringify(compiled.required)}`)
  assert.deepEqual(compiled.properties.source.enum, [...SOURCES])

  // (c) 返回期校验用**真实产出值**（不是手搓对象）：真实降级值与真实可用值都必须零错误。
  const degraded = budgetReport({ pressureTokens: 123 })
  const available = budgetReport({ pressureTokens: 300_000, contextWindow: 1_000_000, projectedTokens: 310_000, source: 'both' })
  assert.deepEqual(validateJsonSchemaValue(compiled, degraded), [])
  assert.deepEqual(validateJsonSchemaValue(compiled, available), [])

  // 负向对照（证明这条检查有牙齿）：删掉 source 键必须恰好报 1 条含 source 的错误。
  const missingSource = { ...degraded }
  delete missingSource.source
  const errors = validateJsonSchemaValue(compiled, missingSource)
  assert.equal(errors.length, 1, `expected exactly 1 error for a missing source, got: ${JSON.stringify(errors)}`)
  assert.match(String(errors[0]), /source/)
})
