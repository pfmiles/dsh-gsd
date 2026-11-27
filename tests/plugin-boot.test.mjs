// tests/plugin-boot.test.mjs — 启动期契约回归（不需要真起服务）。
//
// 2026-11-27 真机 boot 抓到：`ctx.effect` 的生成器里 yield 了一个 Promise（动态
// import），cordis 判 `TypeError: Invalid effect`，整个 `gsd` row 直接失败 —— 72 个
// 技能全丢，而单测全绿。本文件用 cordis 的契约镜像在测试期复现那条规则：
//   · effect 回调返回 function / null → ok
//   · 返回 Promise → Invalid effect
//   · 返回 iterator 时，yield 的每个值必须 function / null
//
// 依赖宿主包（@deepseek-ai/dsh-skill-filesystem）：本地无 node_modules 的 checkout
// 会 skip，CI（npm install dsh 之后）会真跑。
import { test } from 'node:test'
import assert from 'node:assert/strict'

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
  let mod
  try {
    mod = await import('../index.js')
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return t.skip('host packages (@deepseek-ai/dsh-*) are not installed in this checkout')
    }
    throw error
  }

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