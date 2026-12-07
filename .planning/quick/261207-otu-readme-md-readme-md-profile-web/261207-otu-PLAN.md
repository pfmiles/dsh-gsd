---
task_id: "261207-otu"
title: "README dsh plugin 命令更正:profile 一律默认 web(双语 16 行 + dshmarket + 一致性测试 ⑫ 同波)"
status: ready
mode: quick-full
must_haves:
  truths:
    - "DSH ≥ v0.2.1-alpha.1 起 `--profile <name>` 是 `dsh plugin` 必填参数且须位于被转发参数之前(本机 @deepseek-ai/dsh@0.2.2-rc.5 源码+实测);裸 `dsh plugin add …` 报 `required option '--profile <name>' not specified`。"
    - "新 canonical = `dsh plugin --profile web add dsh-gsd`(D7 锁定)。README 需改 16 行命令(zh 8/en 8;L39/L158 各行含 2 个命令串,共 18 个命令串)——grounding 复核与 RESEARCH Q1 矩阵逐字一致;矩阵开头「14 行」系笔误,以矩阵列表 16 行为准。"
    - "改后 README 每半(zh/en)顶格 canonical 命中 2 行、缩进命中 1 行:升级块命令(L48/L167)改后与快速开始顶格命令 byte 完全相同(升级语义=重跑安装),因此 tests/docs-consistency.test.mjs ⑫ 的 per-half 顶格计数必须 1→2、总数 2→4,缩进 1/2 不变。研究报告未预判此点,这是守卫增强而非减弱:升级块从此被 byte 锁。"
    - "npm test = `node --test --test-concurrency=1 tests/*.test.mjs`;前置 Node ≥ 24(本机 v24.21.0 已确认)+ 先 `node build.mjs` 产 hooks/(build/lib/check-pins.mjs 与 hooks/ 现已在场);host-gated 4 例缺宿主 checkout 时转 skip 不判 fail(D4 预期)。"
    - "⑯ 把 BUILD.md:16 锁死为 tests/*.test.mjs 顶层 test( 注册行总数,故本 quick 不得新增任何 `test(` 注册行,只在既有 ⑫ 内部改常量/预期/锚/注释。"
  artifacts:
    - "README.md(16 行命令串与 4 处引导词;行号不变)"
    - "docs/dshmarket/README.md(L16 命令、L19 一致性叙述)"
    - "tests/docs-consistency.test.mjs(⑫ 全段同步,不新增 test( 注册行)"
    - "本 PLAN.md"
  key_links:
    - "README.md#L13-L76(zh 命令区)/ README.md#L132-L195(en 命令区)"
    - "tests/docs-consistency.test.mjs#L293-L344(⑫ 唯一逐字锁定断言)"
    - "docs/dshmarket/README.md#L15-L19(byte 锁对象)"
    - "tests/docs-consistency.test.mjs#L540-L585(⑯ 注册行计数,禁止新增 test()"
---

# PLAN: 261207-otu — README `dsh plugin` 命令更正(--profile web 默认)

Quick 任务,3 个聚焦任务。只改 3 个文件:**README.md**、**docs/dshmarket/README.md**、**tests/docs-consistency.test.mjs**。所有改动用 Edit 工具逐处替换,不整文件重写。全程禁 git 写与 STATE/ROADMAP/REQUIREMENTS/BUILD.md/MIGRATION.md/package.json 触碰(D5);命令串替换用 replace_all 时不同 old 串互不为对方前缀,且按下列顺序执行即可。

---

## Task 1 — README.md:16 行命令串 + 4 处引导词(D1/D2/D3/D6)

**files:** README.md

**action:**

以下 10 步在 README.md 内**严格按序**执行(D3:每一步都同时覆盖 zh/en 两半,括号注命中行;行号在改动前后不变;共 18 个命令串)。**顺序不可调换**:裸名串 ``dsh plugin add dsh-gsd`` 是缩进行与 ``@<version>`` 行的子串,必须先做步骤 3/4 再用步骤 5 的 replace_all,否则步骤 3/4 的 old 串会提前消失导致 Edit 找不到匹配。

1. replace_all(D1,6 处):old ``dsh plugin --profile <name> add dsh-gsd`` → new ``dsh plugin --profile web add dsh-gsd``(zh L39/L48/L74、en L158/L167/L193)。
2. replace_all(D1,2 处):old ``dsh plugin --profile <name> remove dsh-gsd`` → new ``dsh plugin --profile web remove dsh-gsd``(zh L45 / en L164)。
3. replace_all(D2/D6,2 处):old ``dsh plugin add dsh-gsd@<version>`` → new ``dsh plugin --profile web add dsh-gsd@<version>``(zh L76 / en L195;句尾版本形态长句逐字不动)。
4. replace_all(D2,2 处):old 2 空格缩进版 ``  dsh plugin add dsh-gsd`` → new ``  dsh plugin --profile web add dsh-gsd``(zh L16 / en L135;2 格缩进保留在 new 串内)。
5. replace_all(D2,2 处):old ``dsh plugin add dsh-gsd`` → new ``dsh plugin --profile web add dsh-gsd``(此时仅剩 zh L26 / en L145 恰 2 处;步骤 3/4 已先行消去 @version 与缩进行的匹配)。
6. replace_all(D2,4 处):old ``dsh plugin add github:pfmiles/dsh-gsd`` → new ``dsh plugin --profile web add github:pfmiles/dsh-gsd``(zh L39/L75、en L158/L194)。
7. 唯一整行替换(D1,zh L39):old = ``> 指定 profile:`dsh plugin --profile web add dsh-gsd`;从 GitHub 仓库安装:`dsh plugin --profile web add github:pfmiles/dsh-gsd`。更多见下方「细节」。`` → new = ``> 指定 profile（默认 web，可替换为其他 profile 名）:`dsh plugin --profile web add dsh-gsd`;从 GitHub 仓库安装:`dsh plugin --profile web add github:pfmiles/dsh-gsd`。更多见下方「细节」。``
8. 唯一整行替换(D1,en L158):old = ``> Target a profile: `dsh plugin --profile web add dsh-gsd`; install from GitHub: `dsh plugin --profile web add github:pfmiles/dsh-gsd`. More in "Details" below.`` → new = ``> Target a profile (defaults to `web`; any other profile name works): `dsh plugin --profile web add dsh-gsd`; install from GitHub: `dsh plugin --profile web add github:pfmiles/dsh-gsd`. More in "Details" below.``
9. 唯一整行替换(D1,zh L74):old = ``- 指定 profile:`dsh plugin --profile web add dsh-gsd```` → new = ``- 指定 profile（默认 web，可替换为其他 profile 名）:`dsh plugin --profile web add dsh-gsd````
10. 唯一整行替换(D1,en L193):old = ``- Target a profile: `dsh plugin --profile web add dsh-gsd```` → new = ``- Target a profile (defaults to `web`; any other profile name works): `dsh plugin --profile web add dsh-gsd````

不得改动(D6):L13/L132 特性区标题「裸名即最新版」、L19/L25/L47 注释与「升级=重跑」叙述(语义在新命令下仍成立)、L76/L195 句尾版本形态长句、L23 en 版本号、CHANGELOG 引用(L85/L204)、其他任何行。逐步完成后自查:README 全文 `--profile <name>` 0 处、`--profile web` 16 行(D1 门板)。执行全程不跑 git 写、不碰 STATE.md/ROADMAP.md/REQUIREMENTS/BUILD.md/MIGRATION.md/package.json(D5)。

**verify:**

<automated>
grep -n -- '--profile <name>' README.md; echo "---"; grep -c -- '--profile web' README.md; echo "---"; grep -n -- 'dsh plugin add dsh-gsd' README.md; echo "---"; grep -n -- '指定 profile（' README.md | wc -l; grep -n -- 'Target a profile (defaults' README.md | wc -l
</automated>

预期输出:第一段无输出;第二段输出 `16`;第三段无输出(裸名串已全部带 flag);第四五段各输出 `2`(zh 引导词 L39/L74、en L158/L193)。

**done:** 上述均达标;且 `node --test tests/docs-consistency.test.mjs` 此刻因 Task 2 未动的测试锚而红属预期,不在此任务内修。

---

## Task 2 — docs/dshmarket/README.md + tests/docs-consistency.test.mjs ⑫ 同波(D4/D7)

**files:** docs/dshmarket/README.md, tests/docs-consistency.test.mjs

**action:**

**A. docs/dshmarket/README.md(D7,2 处):**

A1. old(L16,代码块内顶格)``dsh plugin add dsh-gsd`` → new ``dsh plugin --profile web add dsh-gsd``。
A2. old(L19 整句):``它与 README 快速开始与特性区里的安装命令逐字一致（README 细节另有指定 profile / 钉版形态）。该命令能否解析取决于 Phase 5 首发时的 `dist-tags.latest`。`` → new:``它与 README 快速开始 / 升级块顶格命令逐字节一致（特性区缩进块同命令串，仅多 2 格缩进；README 细节另有指定 profile / github 安装 / 钉版本形态）。该命令能否解析取决于 Phase 5 首发时的 `dist-tags.latest`。``(L11 标题不动,D6)。

**B. tests/docs-consistency.test.mjs ⑫ 段(L293-344)——改既有断言内部,不新增、不删除任何 `test(` 注册行(⑯ L540-585 锁死总数):**

B1.(L297-298 两个 byte 常量)old:``  const NAKED_INSTALL = 'dsh plugin add dsh-gsd'
  const INDENTED_INSTALL = '  dsh plugin add dsh-gsd'`` → new:``  const NAKED_INSTALL = 'dsh plugin --profile web add dsh-gsd'
  const INDENTED_INSTALL = '  dsh plugin --profile web add dsh-gsd'``
B2.(L293 标题 + L294-296 头注释)old 三行:``test('⑫ G-2 裸名 install 串逐字一致（README 两半各 2 行：顶格命令 + 特性区缩进块 / dshmarket ≥1 行 / byte 相等）', () => {
  // 2026-12-02：canonical 收敛为裸名（不绑 profile、不绑版本）。README 中两种承载形态：
  // 顶格命令行（快速开始代码块，column 0）与特性区代码块（列表项内缩进 2 格），各按整行
  // byte 锁定；指定 profile / 钉版形态在 README 细节，不参与本锚。`` → new 三行:``test('⑫ G-2 canonical install 串（--profile web）逐字一致（README 两半各 3 行：顶格 2 + 特性区缩进 1 / dshmarket ≥1 行 / byte 相等）', () => {
  // 2026-12-07（quick 261207-otu，D1/D2/D7）：canonical 收敛为 `dsh plugin --profile web add dsh-gsd`
  //（profile 默认 web，与 dshmarket byte 锁同波）。README 两半各 3 处承载：快速开始顶格命令、
  // 升级块顶格命令（升级 = 重跑安装，byte 必然同串）、特性区缩进 2 格块；顶格 2 行 + 缩进 1 行
  // 按整行 byte 锁定。github: / 钉版形态在 README 细节区，不参与本锚。``
B3.(per-half 顶格计数 1→2)old:``      hitsBy(half, NAKED_INSTALL).length, 1,
      `README ${name} 段的顶格裸名 install 行应恰 1 行（快速开始块），实际 ${hitsBy(half, NAKED_INSTALL).length} 行`,`` → new:``      hitsBy(half, NAKED_INSTALL).length, 2,
      `README ${name} 段的顶格 canonical install 行应恰 2 行（快速开始 + 升级块——升级本就是重跑安装），实际 ${hitsBy(half, NAKED_INSTALL).length} 行`,``
B4.(顶格总数 2→4)old:``    readmeTopHits.length, 2,
    `README.md 的顶格裸名 install 行应恰 2 行（双半各一），实际 ${readmeTopHits.length} 行`,`` → new:``    readmeTopHits.length, 4,
    `README.md 的顶格 canonical install 行应恰 4 行（双半各 2：快速开始 + 升级块），实际 ${readmeTopHits.length} 行`,``
B5.(缩进总数不变,仅措辞)old:``    `README.md 的特性区缩进裸名 install 行应恰 2 行（双半各一），实际 ${readmeIndentHits.length} 行`,`` → new:``    `README.md 的特性区缩进 canonical install 行应恰 2 行（双半各一），实际 ${readmeIndentHits.length} 行`,``
B6.(L322-327 `--profile <name>` 字面锚 → `--profile web`,per-half 循环结构保留)old:``  // 指定 profile 形态必须双语在场（profile 定向安装是裸名命令的对偶面）。
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(
      half.includes('--profile <name>'),
      `README ${name} 段缺 --profile <name> 定向安装形态`,
    )`` → new:``  // canonical 形态（带 --profile web）必须双语在场。
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(
      half.includes('--profile web'),
      `README ${name} 段缺 --profile web canonical 形态`,
    )``
B7.(market 两条报错文案措辞,逻辑零改动——`marketHits ≥1` 计数与 `hit === readmeTopHits[0]` byte 相等锁保留,guard 不减):old = ``    `docs/dshmarket/README.md 的裸名 install 整行应 ≥1 行，实际 ${marketHits.length}`,`` → new = ``    `docs/dshmarket/README.md 的 canonical install 整行应 ≥1 行，实际 ${marketHits.length}`,``;old = ``      `docs/dshmarket/README.md 的裸名 install 行与 README 顶格副本不 byte 相等：'${hit}' vs '${readmeTopHits[0]}'`,`` → new = ``      `docs/dshmarket/README.md 的 canonical install 行与 README 顶格副本不 byte 相等：'${hit}' vs '${readmeTopHits[0]}'`,``

file 顶部 L10「裸名 install 串逐字一致性」英文注释顺带同波:old ``⑪⑫（G-2）：dshmarket 条目 schema 与裸名 install 串逐字一致性；`` → new ``⑪⑫（G-2）：dshmarket 条目 schema 与 canonical install 串（--profile web）逐字一致性；``。

(可选微调,不新增 `test(` 注册行;若旧串 grep 不到即已是最新,跳过该步。)

**verify:**

<automated>
node --test tests/docs-consistency.test.mjs
</automated>

泛红排查顺序:先看 ⑫ 报错文案(a. README 某半顶格数 ≠ 2 → Task 1 步骤 1/3 漏改;b. `--profile web` 缺失 → Task 1;c. dshmarket 不命中/byte 不等 → 本任务 A1)。

**done:** 该文件绿灯;`grep -Ec "^test(\.(skip|todo|only))?\(" tests/docs-consistency.test.mjs` 与改动前数字一致(与 ⑯ L569 注册行正则同口径——`test.skip(`/`test.todo(`/`test.only(` 变体均计入,未新增注册行)。

---

## Task 3 — 全量验证回路(D4/D5)

**files:** (改动面核对)

**action:** 不修改任何文件。按 D4 跑全量;按 D5 做只读核对。若 Task 1/2 verify 未绿,先回修对应任务再进本任务。

**verify:**

<automated>
node build.mjs && npm test && git diff --stat && git status --short
</automated>

判定:全量 `npm test` pass(x skip 允许,仅 host-gated 4 例,缺宿主 checkout 时 skip 不判 fail,D4);`git diff --stat` 只列出 README.md、docs/dshmarket/README.md、tests/docs-consistency.test.mjs 三文件;`git status --short` 无新增越界追踪文件(只读命令,D5 不禁止)。

**done:** 上述判定全部满足;SUMMARY 由 orchestrator 记录偏差(D5:不改 STATE.md Quick Tasks 表、不 `git add/commit`)。

---

## Risks / 待 orchestrator 裁定

- ⑫ 顶格计数 1→2/总数 2→4 的预期修正是**守卫增强**(新锁住升级块 byte 形态),非新增判据,不触发 ⑯;若 orchestrator 认为必须增设新判据(如「`--profile web` 不得带 `<name>` 残留」的双负向),需另行改动 BUILD.md 计数口径,本计划不纳入。
- RESEARCH 开头「14 行」计数与矩阵本体(16 行)不一致:以本次 grounding 直读 README 为准=16 行命令行、18 个命令串(zh 8/en 8;L39/L158 双串)。
