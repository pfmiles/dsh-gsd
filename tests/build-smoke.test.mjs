// tests/build-smoke.test.mjs — 产物断言（一次真实 pack→stage→gate 循环，wave 级）。
//
// 覆盖 plan 01-02 Task 3 五组断言：真实构建成功、76 棵树与 scripts/ 固化
// （SKIL-03 的 MODULE_NOT_FOUND 回归防线）、identity JSON、INST-02 build 侧
// 零 '~/.dsh' 字面量、SKIL-04 adapter 72×1（均恰一注入标记）。
// 01-validate-phase 审计追加 ⑥⑦⑧ 三组：hooks 桥接 fail-open 回归防线
// （01-03 Task 2 / 2d45fac）机器化 —— wrapper 逐字节重放 + registry 经
// wrapper 调度 + 注册命令行组件级 .env 拦截/放行契约。
// 01-REVIEW 修复追加：WR-01 ②档 .build-cache 篡改 → exit 2 负向防线（本文件
// 末条 test）；WR-02 真实构建前置探测（暖缓存/registry）→ 缺失时 t.skip。
// 05-02 (D-10-5) 追加 ⑨：`gsd-core/bin/lib/ui-frontend-evidence.cjs` 的 `SKIP_DIRS`
// 补丁经 canonical 覆盖件 + 拷贝步落地，断言**构建后**的存在性 / 与 canonical 的
// 字节等值 / `SKIP_DIRS` 成员行里 `.gsd-build-tmp` 恰 1 行（不新增 test(，所以
// BUILD.md:16 的套件计数不受影响）。
// 11-01 追加 ⑩：DSH PostToolUse 配置热重载适配器 `hooks/dsh-config-reload.cjs` ——
// 对抗性 pre-rm + 构建#1 后存在性 + 与 canonical 字节等值 + 注册表 17 command /
// 5 事件键 / 14 行 / 11 matcher 键 + write|edit 行 2 元断言 + 构建#2 与构建#1
// 产物字节相等（重放确定性；同样不新增 test(，BUILD.md:16 套件计数不受影响）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// 引擎版本从 pins.json 的矩阵头取（单一真值）：写死会把工作树的产物重建回旧版本，
// 而 build-smoke 是**原地**构建——2026-11-27 实测到"测试跑完，repo 的 gsd-core 被
// 重建回 1.20.1，随后装进 profile 的也是 1.20.1"的假绿/假旧链条。
const GSD_VERSION = JSON.parse(readFileSync(join(ROOT, 'build', 'assets', 'pins.json'), 'utf8')).matrix.gsd[0]

// 子进程环境白名单构造：继承 PATH/HOME 等必需项，显式 delete 三档离线 env
// 防止执行器环境残留干扰，然后注入请求版本（与 plan verify 的构造语义一致）。
const buildEnv = () => {
  const env = { ...process.env }
  for (const k of ['GSD_TARBALL', 'GSD_PACKAGE_DIR', 'GSD_BUILD_SOURCE']) delete env[k]
  env.GSD_VERSION = GSD_VERSION
  return env
}

// WR-02：真实构建的隐性前置 = 暖缓存（②档，gitignored，新克隆不存在）或
// registry 可达（④档 npm pack）。两者皆无时真实构建会在 execFileSync 里以
// 不透明的 exit 1 抛错，误报为构建失败——先探测，缺前置 → t.skip 并说明，
// 静态断言不受影响（跟随该 test 内构建产物执行）。
const CACHE_TGZ = join(ROOT, '.build-cache', `opengsd-gsd-core-${GSD_VERSION}.tgz`)
const canBuild = (() => {
  if (existsSync(CACHE_TGZ)) return true
  try {
    execFileSync('npm', ['view', `@opengsd/gsd-core@${GSD_VERSION}`, 'version'], { stdio: 'pipe', timeout: 15000 })
    return true
  } catch {
    return false
  }
})()

test('真实构建 → 产物断言（76 树 / identity / 零 ~/.dsh / adapter 72×1 / hooks 桥接守卫）', { timeout: 420000 }, (t) => {
  if (!canBuild) {
    t.skip(`full-build smoke requires warm ${CACHE_TGZ} or registry access — neither available (offline cold clone)`)
    return
  }
  // 对抗性前置（⑥ 的断言前提）：wrapper 由 build.mjs ⑤ 捕获段每轮重放；
  // 先删除再构建——若捕获段被删回归，其余 5 组断言与 gates 均不触碰该文件，
  // 只有本断言暴露（防 stale 文件假绿——01-03 第一轮快照教训）。
  rmSync(join(ROOT, 'hooks', 'dsh-gsd-suite', 'run.cjs'), { force: true })
  // ⑩ 对抗性前置（同 ⑥ 的断言前提）：适配器由 build.mjs ⑤ 拷贝段每轮重放；
  // 先删再构建——若拷贝步被删回归，stale 文件无法假绿（其余 ⑩ 断言皆不触碰
  // 该文件，只有「构建后存在 + 字节等值」暴露）。
  rmSync(join(ROOT, 'hooks', 'dsh-config-reload.cjs'), { force: true })

  // ① 真实构建成功（离线 .build-cache 暖缓存档；gates 内嵌于 build 且已通过，
  //    失败即非零 exit → execFileSync 抛错）
  const buildOut = execFileSync('node', ['build.mjs'], { cwd: ROOT, env: buildEnv(), stdio: 'pipe', encoding: 'utf8' })

  // ①′ IN-03（10-REVIEW）改写文件数真值对账：文档面只做 CHANGELOG↔BUILD 互核
  //     （build-docs-rotation ②），真实 counter 只有这次构建知道——build-smoke 是唯一
  //     每轮真跑的守卫，在此把「BUILD.md 成功形态声明的 N」钉到真实输出上。下轮升级
  //     若只改版本锚而忘记同步改写文件数，rotation ② 不红、这里是红的。
  {
    const realN = Number((/rewrote paths in (\d+) files/.exec(buildOut) ?? [])[1])
    assert.ok(
      Number.isInteger(realN) && realN > 0,
      `real build output lacks 'rewrote paths in N files': ${buildOut.slice(-160).trim()}`,
    )
    const declN = Number(
      (/fetched @opengsd\/gsd-core@\d+\.\d+\.\d+, copied \d+ trees, rewrote paths in (\d+) files/
        .exec(readFileSync(join(ROOT, 'BUILD.md'), 'utf8')) ?? [])[1],
    )
    assert.ok(
      Number.isInteger(declN) && declN > 0,
      'BUILD.md success form lacks a rewrite count to reconcile against (build-docs-rotation ② should have flagged this)',
    )
    assert.equal(
      realN,
      declN,
      `BUILD.md success form declares ${declN} rewritten files, but this real build rewrote ${realN} — rotate the 路径改写面 numbers in BUILD.md/CHANGELOG with the new engine`,
    )
  }

  // ② 76 棵树：skills/ 过滤 ^gsd- 后恰 72 + 其余 4 树显式固化断言。
  //    口径继承 01-01：1.20.1 staged 树无 gsd-core/package.json，版本锚点为
  //    gsd-core/VERSION（gsd-core/package.json 断言在该版本上不可成立）。
  const skillDirs = readdirSync(join(ROOT, 'skills')).filter((e) => e.startsWith('gsd-'))
  assert.equal(skillDirs.length, 72, 'expected 72 gsd-* skill trees')
  for (const p of [
    ['gsd-core', 'VERSION'],
    ['scripts', 'fix-slash-commands.cjs'], // scripts/ 固化防线（SKIL-03 MODULE_NOT_FOUND 回归）
    ['config', 'gsd-hooks.json'],
  ]) {
    assert.ok(existsSync(join(ROOT, ...p)), `${p.join('/')} missing`)
  }
  assert.ok(existsSync(join(ROOT, 'hooks')), 'hooks/ missing')

  // ③ SKIL-03 identity：repo 产物独立 CLI 自报精确身份
  const identRaw = execFileSync(
    'node', [join(ROOT, 'gsd-core', 'bin', 'gsd-tools.cjs'), 'runtime-identity', '--raw'],
    { cwd: ROOT, encoding: 'utf8' },
  ).trim()
  const ident = JSON.parse(identRaw)
  assert.equal(ident.packageName, '@opengsd/gsd-core')
  assert.equal(ident.version, GSD_VERSION)

  // ④ INST-02 build 侧：skills/ gsd-core/ hooks/ config/ 零 '~/.dsh' 字面量
  const tildeScan = spawnSync('grep', ['-RIl', '~/.dsh', 'skills', 'gsd-core', 'hooks', 'config'], {
    cwd: ROOT, encoding: 'utf8',
  })
  const tildeHits = (tildeScan.stdout || '').split('\n').filter(Boolean)
  assert.deepEqual(tildeHits, [], `~/.dsh literals remain: ${tildeHits.join(', ')}`)

  // ⑤ SKIL-04 adapter 计数：72 个 SKILL.md 每个恰 1 个注入标记
  for (const d of skillDirs) {
    const f = join(ROOT, 'skills', d, 'SKILL.md')
    const g = spawnSync('grep', ['-c', 'gsd:dsh-adapter begin', f], { encoding: 'utf8' })
    const count = g.status === 0 ? Number((g.stdout || '').trim()) : g.status === 1 ? 0 : null
    assert.equal(count, 1, `adapter block count != 1 in ${f}`)
  }

  // ⑤′ v2.0 / CTX-04：context-budget 检查点只注入 3 份 skill，且各 1 份
  //    （skills/ 是构建产物，手改会被覆盖；这条断言保证注入步骤没被删/没扩散）。
  const CONTEXT_TARGETS = ['gsd-execute-phase', 'gsd-progress', 'gsd-health']
  for (const d of skillDirs) {
    const f = join(ROOT, 'skills', d, 'SKILL.md')
    const g = spawnSync('grep', ['-c', 'gsd:context-budget begin', f], { encoding: 'utf8' })
    const count = g.status === 0 ? Number((g.stdout || '').trim()) : g.status === 1 ? 0 : null
    const expected = CONTEXT_TARGETS.includes(d) ? 1 : 0
    assert.equal(count, expected, `context-budget block count != ${expected} in ${f}`)
  }

  // ⑥ hooks 桥接 fail-open 回归防线（01-03 Task 2 / 2d45fac 机器化）：
  //    wrapper 是 install-gsd-dsh.sh 部署产物、不在 @opengsd/gsd-core npm
  //    tarball 树内，构建必须逐轮重放 canonical 拷贝；缺失 = 全部守卫
  //    MODULE_NOT_FOUND fail-open（① 前已删除，故此处存在即捕获段存活）。
  const WRAPPER = join(ROOT, 'hooks', 'dsh-gsd-suite', 'run.cjs')
  const CANONICAL = join(ROOT, 'build', 'assets', 'dsh-gsd-suite-run.cjs')
  assert.ok(existsSync(WRAPPER), 'hooks/dsh-gsd-suite/run.cjs missing after build — all guards fail open')
  assert.equal(
    readFileSync(CANONICAL, 'utf8'),
    readFileSync(WRAPPER, 'utf8'),
    'wrapper drifted from canonical build/assets/dsh-gsd-suite-run.cjs',
  )

  // ⑦ registry 契约：config/gsd-hooks.json 的 read|grep|bash PreToolUse 组
  //    必须经 wrapper 调度到 gsd-secret-read-guard（防 registry 改走旁路）。
  const registry = JSON.parse(readFileSync(join(ROOT, 'config', 'gsd-hooks.json'), 'utf8'))
  const secretGroup = registry.hooks.PreToolUse?.find((g) => (g.matcher || '').split('|').includes('read'))
  assert.ok(secretGroup, 'config/gsd-hooks.json PreToolUse read group missing')
  const secretCmd = secretGroup.hooks?.[0]?.command ?? ''
  assert.match(secretCmd, /dsh-gsd-suite\/run\.cjs/, `secret-read dispatch must go via wrapper: ${secretCmd}`)
  assert.match(secretCmd, /gsd-secret-read-guard\.js/, `secret-read guard not dispatched: ${secretCmd}`)

  // ⑧ 行为级：注册命令行 + DSH 小写 payload 走 wrapper → guard（组件级拦截
  //    闭环，不依赖活体 DSH 实例；live 工具级拦截仍为 DEV-03 manual-only）。
  const probeDir = mkdtempSync(join(tmpdir(), 'gsd-nyquist-'))
  try {
    writeFileSync(join(probeDir, '.env'), 'DUMMY=1\n')
    const runGuard = (payload) =>
      spawnSync('node', [WRAPPER, 'node', join(ROOT, 'hooks', 'gsd-secret-read-guard.js')], {
        input: payload, encoding: 'utf8',
      })
    const blockRead = runGuard(JSON.stringify({ tool_name: 'read', tool_input: { file_path: join(probeDir, '.env') } }))
    assert.equal(blockRead.status, 2, `read .env must block: ${blockRead.stdout} ${blockRead.stderr}`)
    const decision = JSON.parse(blockRead.stdout)
    assert.equal(decision.decision, 'block')
    assert.equal(decision.code, 'secret-read')
    assert.equal(decision.tool, 'Read')
    const blockBash = runGuard(JSON.stringify({ tool_name: 'bash', tool_input: { command: `cat ${join(probeDir, '.env')}` } }))
    assert.equal(blockBash.status, 2, `bash cat .env must block: ${blockBash.stdout} ${blockBash.stderr}`)
    // 良性对照：README.md 与豁免族 .env.example 放行（exit 0 且无 block JSON）
    const allowReadme = runGuard(JSON.stringify({ tool_name: 'read', tool_input: { file_path: join(ROOT, 'README.md') } }))
    assert.equal(allowReadme.status, 0, `README.md must be allowed: ${allowReadme.stderr}`)
    assert.doesNotMatch(allowReadme.stdout, /decision/, 'benign read must not emit decision JSON')
    const allowExample = runGuard(JSON.stringify({ tool_name: 'read', tool_input: { file_path: join(probeDir, '.env.example') } }))
    assert.equal(allowExample.status, 0, `.env.example (exempt family) must be allowed: ${allowExample.stderr}`)
  } finally {
    rmSync(probeDir, { recursive: true, force: true })
  }

  // ⑨ D-10-5：`SKIP_DIRS` 的**构建期**补丁（canonical 覆盖件 + build.mjs 拷贝步）。
  //    断言的是**这一次构建后的产物**，不是工作树里随手看过的那份：`gsd-core/` 被
  //    `.gitignore:5` 忽略、每次 `node build.mjs` 都被上游 staging 重拷一遍，所以
  //    「只断工作树里的文件」= 今天绿、发布时破（`prepack` 每次发布都重建）。
  //    三条：存在、与 canonical 逐字节相同（与 ⑥ 的 wrapper 断言同形——存在性证明
  //    捕获段活着，字节等值证明拷贝步真的把它盖回去了）、`SKIP_DIRS` 的**成员行**里
  //    `.gsd-build-tmp` 恰 1 行。
  const UI_EVIDENCE = join(ROOT, 'gsd-core', 'bin', 'lib', 'ui-frontend-evidence.cjs')
  const UI_EVIDENCE_CANONICAL = join(ROOT, 'build', 'assets', 'ui-frontend-evidence.cjs')
  assert.ok(
    existsSync(UI_EVIDENCE),
    'gsd-core/bin/lib/ui-frontend-evidence.cjs missing after build — the D-10-5 copy step did not run',
  )
  assert.ok(
    existsSync(UI_EVIDENCE_CANONICAL),
    'build/assets/ui-frontend-evidence.cjs missing — the canonical override (D-10-5) is not tracked, so the copy step has no source',
  )
  const uiBuilt = readFileSync(UI_EVIDENCE, 'utf8')
  assert.equal(
    readFileSync(UI_EVIDENCE_CANONICAL, 'utf8'),
    uiBuilt,
    'built ui-frontend-evidence.cjs drifted from canonical build/assets/ui-frontend-evidence.cjs — the copy was placed after the ⑥ rewrite pass, or the upstream staging copy runs after it (only the built file is evidence: gsd-core/ is gitignored and rebuilt on every publish)',
  )
  // 成员行计数**必须限定在 Set 字面量内**：覆盖件的文件头注释解释了补丁，注释里点名
  // `.gsd-build-tmp`，所以「按全文计数」会把一句散文判成「成员写重」——那是一条错
  // 诊断的红。范围 = `const SKIP_DIRS = new Set([` 到其闭合 `]);`；范围内的行先去掉
  // `//` 到行尾，再只留含该 token 且不含 `*` 或 `/` 的（注释与路径都不可能是成员）。
  const uiLines = uiBuilt.split('\n')
  const setOpen = uiLines.findIndex((l) => l.includes('const SKIP_DIRS = new Set(['))
  assert.notEqual(setOpen, -1, 'SKIP_DIRS declaration not found in the built ui-frontend-evidence.cjs — the D-10-5 anchor moved upstream; re-take the canonical copy')
  let setClose = -1
  for (let i = setOpen + 1; i < uiLines.length; i++) {
    // 闭包行是 `]);` —— 正则必须是「`]` `)` `;` 三个字面量」，写成 `/^\];/` 会漏掉
    // `)`，于是永远找不到闭包（RED→GREEN 首次跑就撞上了这个自造的错诊断）。
    if (/^\]\);$/.test(uiLines[i])) {
      setClose = i
      break
    }
  }
  assert.notEqual(setClose, -1, 'SKIP_DIRS literal is not closed in the built ui-frontend-evidence.cjs — the member-line count has nothing to count in')
  const memberLines = uiLines
    .slice(setOpen, setClose + 1)
    .map((l) => l.replace(/\/\/.*$/, ''))
    .filter((l) => l.includes('.gsd-build-tmp') && !/[*/]/.test(l))
  assert.equal(
    memberLines.length,
    1,
    `SKIP_DIRS Set has ${memberLines.length} .gsd-build-tmp member line(s) (range L${setOpen + 1}-${setClose + 1}), want exactly 1 ` +
      `— 0 = the patch is lost or the copy step did not run; >1 = the member is duplicated inside the Set. ` +
      `Mentions in the header comment are prose and do NOT count (that is why this count is scoped to the Set literal)`,
  )
  const wholeFileMentions = uiLines.filter((l) => l.includes('.gsd-build-tmp')).length
  assert.ok(
    wholeFileMentions >= 1,
    '.gsd-build-tmp is absent from the built ui-frontend-evidence.cjs entirely — neither the Set member nor the header comment survived the copy',
  )

  // ⑩ 11-01：DSH PostToolUse 配置热重载适配器（canonical build/assets/ →
  // build.mjs 拷贝步 → hooks/ 产物）。与 ⑥/⑨ 同形：存在性证明拷贝步活着，
  // 字节等值证明拷贝位在 ⑥ rewrite pass 之前 / 源零 from-pattern。
  const RELOAD_BUILT = join(ROOT, 'hooks', 'dsh-config-reload.cjs')
  const RELOAD_CANONICAL = join(ROOT, 'build', 'assets', 'dsh-config-reload.cjs')
  // (a) 拷贝步存活：① 之前已 pre-rm，此处存在即捕获段 + 拷贝步真的跑了。
  assert.ok(
    existsSync(RELOAD_BUILT),
    'hooks/dsh-config-reload.cjs missing after build — the DSH config-reload copy step did not run (stale-file green is impossible: pre-rm ran before the build)',
  )
  // (b) canonical 在场（否则 = 未 track，拷贝步无源）。
  assert.ok(
    existsSync(RELOAD_CANONICAL),
    'build/assets/dsh-config-reload.cjs missing — the canonical adapter is not tracked, so the copy step has no source',
  )
  // (c) 构建#1 之后：产物与 canonical 逐字节相同。plain cp 无 heredoc 哨兵，
  //     精确等值可达（Phase-09 的哨兵归一化先例只适用于整 tar）。
  assert.equal(
    readFileSync(RELOAD_CANONICAL, 'utf8'),
    readFileSync(RELOAD_BUILT, 'utf8'),
    'built adapter drifted from canonical build/assets/dsh-config-reload.cjs — the copy step was placed after the ⑥ rewrite pass, the source carries a staging-root literal the rewrite mutates, or the capture overwrote the copy',
  )
  // (d) 注册表守恒（复用 ⑦ 已解析的 registry）：17 command / 5 事件键 / 14 行 /
  //     11 matcher 键；PostToolUse write|edit 行 2 元且第 2 元 timeout === 5。
  let commandTotal = 0
  let rowTotal = 0
  let matcherKeys = 0
  for (const rows of Object.values(registry.hooks)) {
    rowTotal += rows.length
    for (const row of rows) {
      if (row.matcher) matcherKeys += 1
      commandTotal += (row.hooks || []).length
    }
  }
  assert.equal(
    commandTotal,
    17,
    `registry drifted from the 17-command/14-row contract: ${commandTotal} command hooks (16 = the dsh-config-reload append was lost)`,
  )
  assert.equal(
    Object.keys(registry.hooks).length,
    5,
    `registry drifted from the 17-command/14-row contract: ${Object.keys(registry.hooks).length} event keys`,
  )
  assert.equal(
    rowTotal,
    14,
    `registry drifted from the 17-command/14-row contract: ${rowTotal} group rows (15 = a new matcher row was opened)`,
  )
  assert.equal(
    matcherKeys,
    11,
    `registry drifted from the 17-command/14-row contract: ${matcherKeys} matcher keys`,
  )
  const writeEditGroup = registry.hooks.PostToolUse?.find((g) => (g.matcher || '') === 'write|edit')
  assert.ok(writeEditGroup, 'config/gsd-hooks.json PostToolUse write|edit group missing')
  assert.equal(
    writeEditGroup.hooks?.length,
    2,
    `write|edit row drifted from the 2-command shape: ${writeEditGroup.hooks?.length ?? 0} hooks (1 = the dsh-config-reload append was lost)`,
  )
  assert.match(
    writeEditGroup.hooks?.[1]?.command ?? '',
    /dsh-config-reload\.cjs/,
    'write|edit row 2nd command must dispatch hooks/dsh-config-reload.cjs',
  )
  assert.equal(
    writeEditGroup.hooks?.[1]?.timeout,
    5,
    'write|edit row 2nd command timeout drifted from 5',
  )
  // (e) 构建#2：再跑一次真实构建后重读产物——与构建#1 的产物字节必须相等。
  //     这里只守重放拷贝的确定性（built① ≡ built②）：canonical 里藏可改写字面
  //     会在 (c)（构建#1 后的 canonical==built）先现形，(e) 不宣称比 (c) 多检出
  //     任何漂移面，它防的是同一份源在两次构建里字节互相漂移（拷贝步/⑥ rewrite
  //     的非确定性）。
  const builtAfter1 = readFileSync(RELOAD_BUILT, 'utf8')
  execFileSync('node', ['build.mjs'], { cwd: ROOT, env: buildEnv(), stdio: 'pipe', encoding: 'utf8' })
  assert.equal(
    readFileSync(RELOAD_BUILT, 'utf8'),
    builtAfter1,
    'adapter bytes drifted between the two builds — the replay copy or the ⑥ rewrite mutated the product non-deterministically across runs',
  )
})

// WR-01 负向：②档 .build-cache 的 tgz 被篡改后，构建必须在解包/执行前被
// NOTICES canonical 双重哈希校验拦截（exit 2 fail-closed），不得静默放行。
// 与上一条 real-build 断言同文件 = node:test 文件内串行，不会与真实构建
// 争用 .build-cache；fixture 用完即还原（含上次异常中断残留的 .smoke-backup）。
test('WR-01 负向：②档 .build-cache 篡改 tgz → 完整性校验 fail-closed exit 2', () => {
  const cacheDir = join(ROOT, '.build-cache')
  const cacheTgz = join(cacheDir, `opengsd-gsd-core-${GSD_VERSION}.tgz`)
  const backup = `${cacheTgz}.smoke-backup`
  mkdirSync(cacheDir, { recursive: true })
  if (!existsSync(cacheTgz) && existsSync(backup)) renameSync(backup, cacheTgz) // 上次中断残留：先恢复真身再备份
  const hadReal = existsSync(cacheTgz)
  try {
    if (hadReal) renameSync(cacheTgz, backup)
    writeFileSync(cacheTgz, `tampered fixture — NOT the real @opengsd/gsd-core@${GSD_VERSION} tarball\n`)
    const r = spawnSync('node', ['build.mjs'], { cwd: ROOT, env: buildEnv(), encoding: 'utf8' })
    const out = `${r.stderr}${r.stdout}`
    assert.equal(r.status, 2, `tampered .build-cache tgz must fail-closed (exit 2), got ${r.status}: ${out.trim().slice(0, 300)}`)
    assert.match(out, /checksum mismatch/, 'exit 2 must come from the NOTICES integrity check, not a downstream gate')
  } finally {
    if (hadReal) {
      rmSync(cacheTgz, { force: true })
      renameSync(backup, cacheTgz)
    } else {
      rmSync(cacheTgz, { force: true })
    }
  }
})
