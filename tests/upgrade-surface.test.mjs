// tests/upgrade-surface.test.mjs — 升级面守恒的持久守卫（phase 10 validate 追加：
// 10-04 Task 2/Task 3 的 registry 面与 72==72 计数沉淀为自动化测试）。
//
// ① registry 面（UPG-02 M-3 复证）：config/gsd-hooks.json 为 DSH 派生注册面，
//    解析合法、hooks 非空、零 cursor/statusline 注册引用——1.25 上游新增的
//    autopause hook 不产生 DSH 桥接消费面（13-DIFFS 承保判定）；
// ② 73 skills == 73 commands（UPG-04）：built skills/ 树的 SKILL.md 计数与
//    `^name: gsd-` 计数等值且均 73——取名脱钩/技能增删即红；
//    全量构建路径（build-smoke 真跑）另有 adapter 73×1 断言，本文件提供
//    build-smoke 因冷克隆 skip 时的廉价静态计数层。
// 产物树缺席（冷克隆未构建）时按 WR-02 惯例 skip 并说明。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REGISTRY = join(ROOT, 'config', 'gsd-hooks.json')
const SKILLS = join(ROOT, 'skills')

test('① registry 面：形状合法、消费面只经 run.cjs wrapper、零 cursor/statusline 注册引用', (t) => {
  if (!existsSync(REGISTRY)) {
    t.skip('product tree not built (run `node build.mjs`) — registry only exists post-build')
    return
  }
  const raw = readFileSync(REGISTRY, 'utf8')
  const parsed = JSON.parse(raw) // 解析抛错即红
  assert.equal(typeof parsed.hooks, 'object', 'registry must expose a hook-point map')
  const points = Object.keys(parsed.hooks)
  assert.ok(points.length >= 1, 'registry hook-point map must not be empty')
  let entries = 0
  for (const point of points) {
    assert.ok(Array.isArray(parsed.hooks[point]), `${point}: hook-point value must be a group array`)
    for (const group of parsed.hooks[point]) {
      assert.ok(Array.isArray(group.hooks), `${point}: group must carry a hooks array`)
      for (const hook of group.hooks) {
        assert.equal(hook.type, 'command', `${point}: every registered hook must be a command hook`)
        assert.ok(hook.command.includes('hooks/dsh-gsd-suite/run.cjs') || hook.command.includes('hooks/dsh-config-reload.cjs'), `${point}: hook command must route through the run.cjs wrapper (direct-attach exemption: hooks/dsh-config-reload.cjs — the PostToolUse DSH-dialect adapter per 11-CONTEXT; bridge-only consumption stays run.cjs for every other hook)`)
        entries += 1
      }
    }
  }
  assert.ok(entries >= 1, 'registry must register at least one command hook')
  assert.ok(!/cursor|statusline/i.test(raw), 'registry must stay free of cursor/statusline hook references (upgrade zero-change face)')
})

test('② 73 skills == 73 commands：built skills/ 计数守恒', (t) => {
  if (!existsSync(SKILLS)) {
    t.skip('product tree not built (run `node build.mjs`) — skills counting needs the built tree')
    return
  }
  const dirs = readdirSync(SKILLS).filter((d) => d.startsWith('gsd-'))
  let files = 0
  let names = 0
  for (const d of dirs) {
    const f = join(SKILLS, d, 'SKILL.md')
    if (existsSync(f)) {
      files += 1
      const head = readFileSync(f, 'utf8')
      if (/^name: gsd-/m.test(head)) names += 1
    }
  }
  assert.equal(files, 73, 'skill file count drifted from 73 (skill added/removed outside the upgrade plan)')
  assert.equal(names, 73, 'SKILL `^name: gsd-` count drifted from 73 (name/front-matter decoupled)')
})
