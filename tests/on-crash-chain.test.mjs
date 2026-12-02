// tests/on-crash-chain.test.mjs — GSD_SECRET_READ_GUARD_ON_CRASH=deny 可用性判定链
// 的静态两段持久守卫（phase 10 validate 追加：10-04 Task 2 gate 2b 机器化；
// 三段链的 (c) 宿主级 live crash/deny 注入按 Key Decision 10 不实机破坏，
// 仍归 10-VALIDATION.md Manual-Only——本文件把 (a)(b) 两段从手册提为自动化）。
//
// 链 (a) 消费点：built hooks/gsd-secret-read-guard.js 消费该 env 键；
// 链 (b) 透传：hooks/dsh-gsd-suite/run.cjs 的 spawnSync **无 env: 键**且全量
// forward process.argv —— hook 子进程继承宿主全量环境，ON_CRASH env 不会被过滤。
// 产物树缺席（冷克隆未构建）时按 WR-02 惯例 skip 并说明。① 断言的是 1.24.0
// 上游专属面（ON_CRASH 消费 + deny 判定），另加引擎版本前置：树版本必须等于
// pins.matrix.gsd[0]（与 build-smoke 同源口径），旧树（回归档格/取证构建残留）
// 按名 skip 而非对旧树判红（10-REVIEW WR-01 修复）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const GUARD = join(ROOT, 'hooks', 'gsd-secret-read-guard.js')
const RUN_CJS = join(ROOT, 'hooks', 'dsh-gsd-suite', 'run.cjs')

const productTreeBuilt = existsSync(GUARD) && existsSync(RUN_CJS)

// WR-01（10-REVIEW）：产物树是 gitignored 构建输出，引擎版本取决于上次成功构建——
// 文件存在 ≠ 树是当前引擎。① 的 ON_CRASH 消费面是 1.24.0 专属属性，故把版本前置
// 做成显式判据：树版本 ≠ pins.matrix.gsd[0] 时按名 skip（回归档格 / 维护者取证构建
// 留下的旧树不再产生假红），fail-closed 语义不变（当前引擎树上的断言一个不省）。
const PINS = JSON.parse(readFileSync(join(ROOT, 'build', 'assets', 'pins.json'), 'utf8'))
const TREE_ENGINE = (() => {
  try { return readFileSync(join(ROOT, 'gsd-core', 'VERSION'), 'utf8').trim() } catch { return '' }
})()

test('① 消费点：built secret-read-guard 消费 GSD_SECRET_READ_GUARD_ON_CRASH', (t) => {
  if (!productTreeBuilt) {
    t.skip('product tree not built (run `node build.mjs`) — consumption chain only exists post-install')
    return
  }
  if (TREE_ENGINE !== PINS.matrix.gsd[0]) {
    t.skip(`ON_CRASH consumption is a ${PINS.matrix.gsd[0]}-only upstream surface — built product tree engine is '${TREE_ENGINE || 'absent'}' (rebuild with \`node build.mjs\` to re-check)`)
    return
  }
  const src = readFileSync(GUARD, 'utf8')
  assert.ok(
    src.includes('GSD_SECRET_READ_GUARD_ON_CRASH'),
    '1.24 secret-read-guard does not consume GSD_SECRET_READ_GUARD_ON_CRASH (upstream diff list wrong)',
  )
  assert.ok(src.includes("process.env.GSD_SECRET_READ_GUARD_ON_CRASH === 'deny'"), 'deny branch judgment missing from guard')
})

test('② 透传：run.cjs spawnSync 无 env: 键且全量 forward argv（宿主 env 不被过滤）', (t) => {
  if (!productTreeBuilt) {
    t.skip('product tree not built (run `node build.mjs`) — bridge wrapper not present')
    return
  }
  const src = readFileSync(RUN_CJS, 'utf8')
  const m = src.match(/spawnSync\(resolved, process\.argv\.slice\(3\), \{[\s\S]*?\}\)/)
  assert.ok(m, 'run.cjs spawnSync shape not found (bridge was reshaped)')
  assert.ok(!/env\s*:/.test(m[0]), 'run.cjs filters host env — ON_CRASH availability claim would be wrong')
})
