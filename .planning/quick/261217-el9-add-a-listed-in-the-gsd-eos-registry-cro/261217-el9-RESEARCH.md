# RESEARCH — 261217-el9: Add "Listed in the GSD EoS Registry" cross-link line to README (zh/en)

**Input:** quick-task brief（讨论阶段 All clear，无 CONTEXT.md；背景事实已锁定，不再查证：gsd-core PR #7222 已并入默认分支 next；收录页 = https://github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md；Discussion = #7221）。
**Repo:** `dsh-gsd@1.25.0-1`，milestone v2.2 已归档。**Confidence:** HIGH（全部结论均对当前源码逐行核实）。
**CLAUDE.md:** 不存在——无额外项目约束文件（同上轮 quick 261216-g3h 研究结论 `[ASSUMED: 未见到文件]`）。

## Summary

向 README 双语两半各加**一行**文本互链（不是徽章、不动已有行、不动任何其他文件）。推荐位置：每半个的 H1 + 粗体标语之后（zh 在 L5 之后、en 在 L110 之后）——「收录」属可识别性事实，置顶可见、两半对称；该处上方已有 shields 徽章区约束（⑨ 只许 1 枚 shields.io 徽章），但**纯文本链接不是徽章**，与 ⑨ 零冲突。措辞须双语成对、且 "Listed in the GSD EoS Registry" 英文字样出现在链接相邻文字或链接文本里。

**Primary recommendation:**
- zh 半（插在 L5 `**给 DeepSeek Harness…**` 之后）：`**Listed in the GSD EoS Registry** —— dsh-gsd 已收录于 gsd-core 官方 [GSD EoS Registry](https://github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md)。`
- en 半（插在 L110 `**GSD for DeepSeek Harness…**` 之后）：`**Listed in the [GSD EoS Registry](https://github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md).**`

## 1. Insertion Position（均 `[VERIFIED: README.md:1-209]`）

- README 中文段在前、英文段从**第二个** `# dsh-gsd` H1（L108）起 `[VERIFIED: tests/docs-consistency.test.mjs:41-45]`。L106 的 `---` 分隔行落在 zh 半（enStart 是第二个 H1 行首）。
- 候选 A（推荐）：各半 H1+标语之下（zh L5 后 / en L110 后）——识别性事实置顶、两半对称、与徽章/快速开始区互不干扰。
- 候选 B：底部链接簇（zh L100「构建与复验…」旁 / en L205 同句旁）——与外部链接并列，但可见性弱于 A。
- 不做：顶部加徽章（⑨ 断言 shields.io 徽章全文恰 1 枚 `[VERIFIED: tests/docs-consistency.test.mjs:177-182]`；真实图片徽章会踩线，纯文本行不会）、改已有行、移动 `---` 或 H1。
- 措辞硬约束：两半都必须含字面 `Listed in the GSD EoS Registry`（任务要求：链接文本或紧邻文字）；zh 半配中文散文、en 半配英文散文（防「把 zh 半复制到 en 半」的假双语——本仓 WR-05/IN-04 语言判别纪律 `[VERIFIED: tests/docs-consistency.test.mjs:693-697,812-866]`）。

## 2. 入库风险：docs-consistency 锚点逐条判定 + 其他套件

判定方法：新增行只含中文散文 + `**Listed in the GSD EoS Registry**` + 一个 `github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md` 链接；无 `dsh-gsd@`、无 `add github:`、无徽章图片。逐条（全部 `[VERIFIED: tests/docs-consistency.test.mjs]`）：

| 锚 | 判定 | 理由 |
|---|---|---|
| ① | 不受影响 | 只查两半含 `Node ≥ 24`（:57-58） |
| ② | 不受影响 | `engines.dsh`/pins.tested 面（:61-83） |
| ③ | 不受影响 | `specCaptures()` 匹配 `/dsh-gsd@([^\s`]+)/g`（:50-51）——推荐措辞无 `dsh-gsd@` 字面 |
| ④ | 不受影响 | 旧编码 `0.1.0-gsd1.20.1` 零出现（:108-121），新行不含 |
| ⑤ | 不受影响 | 同上 regex + `dsh-gsd@latest` 负哨兵（:123-137），新行不含 |
| ⑥ | 不受影响 | `pkg.version`（:139-146），不动 package.json |
| ⑦ | 不受影响 | 两半 `allow-version` 原位在场（:148-151） |
| ⑧ | 不受影响 | CHANGELOG 面（:156-166），不动 CHANGELOG |
| ⑨ | 不受影响 | 新行非 shields.io 徽章（:175-190）；两半 `MIT`/`THIRD-PARTY-NOTICES.md` 锚原行未动（:192-198）。⚠ 若把互链做成**图片徽章**则全文恰 1 枚断言红——计划里禁止 |
| ⑩ | 不受影响 | package.json 元数据面（:201-241） |
| ⑪ | 不受影响 | dshmarket 条目（:265-310） |
| ⑫ | 不受影响 | canonical install 行按整行 byte 计数（:317-334），新行不是该形态；`add github:` 负哨兵（:366-369）——URL 含 `github.com` 但不含 `add github:` 字面 |
| ⑬ | 不受影响 | manifest 键闭集（:376-408） |
| ⑭ | ⚠注意 | 负向：两半不得含 `docs/MIGRATION.md` 子串（:426-431）。新行 URL 含 `docs/registries/eos-registry.md`，**不含** `docs/MIGRATION.md`——安全；但计划措辞勿引入该字串 |
| ⑮ | 不受影响 | `--test-concurrency=1` 三处（:500-554） |
| ⑯ | ⚠注意 | 活体测试计数自校验（:570-615）。**只加 README 行、不碰 tests/** 则计数不变（当前 102，BUILD.md:16 预期 102 `[VERIFIED: BUILD.md:16]`，docs-consistency 顶层 `test(` 注册 23 条）。若为「防漂」新增锚断言，切勿新注册 `test(`——否则必须同步旋转 BUILD.md:16 的「预期 N」与「N/N」两种形态 + pass/skip 散文（上轮 261216-g3h 的既定纪律 `[VERIFIED: 上轮 RESEARCH §2]`）。**推荐零旋转路径：把新锚 assert 追加进既有 per-half test（如 ⑰）内部，或本轮不加断言** |
| ⑰⑲⑳ | 不受影响 | 双语在场锚（:660-718），原句未动 |
| ⑱ | 不受影响 | build.mjs 注入文案（:619-655） |
| ㉒ | ⚠注意 | zh 半 BANNED 字面 `16 个 hook` / `16 个守卫/状态 hook` / `只有两类事件不触发` / `does not judge…`；en 半 BANNED `16 hooks` / `16 guard/state hooks` / `Only two event types…` / `不推断写入工具成败`（:815-828）。推荐措辞全数避开——计划措辞逐字对照此表 |
| ㉑㉓ | 不受影响 | MIGRATION 面（:728-803, 873-966），不动该文件 |

**其他 `npm test` 套件（`node --test --test-concurrency=1 tests/*.test.mjs` `[VERIFIED: package.json:56]`）**：全仓 grep 确认除 docs-consistency 外**无一读取 README 内容**——context-budget / bridge-gate / compat-matrix / row-probe / version / notices-consistency / on-crash-chain / upgrade-surface 不读 README；build-smoke 只用 README 作守卫通过性良性对照（exit 0，内容无关 `[VERIFIED: tests/build-smoke.test.mjs:188-190]`）；hooks-config-reload 用临时 `README.md` 文件名（内容无关 `[VERIFIED: :87-91]`）；pack-contents 只查 npm 无条件收录 README.md 条求存在（内容无关 `[VERIFIED: :49,105]`）；build-docs-rotation 只读 CHANGELOG。⇒ 全部不受影响。

## 3. 链接 URL 稳定性

- **现状**：本会话实测 `curl -s -o /dev/null -w '%{http_code}'` → **HTTP 200**（blob/next 正在服务该页）。URL 形态 `blob/next/<path>` 解析至分支头——文件在 `next` 分支上被编辑时链接仍有效；页面路径若被移动/改名才会断。
- **分支改名风险（唯一长期风险）**：若 gsd-core 未来把默认分支从 `next` 换成别的名字，`blob/next` 将 404（GitHub 无永久重定向保证）。届时需要跟进一行 URL 更新。
- **可选加固（不推荐本轮做）**：钉 `blob/<commit-SHA>` 可获永久性，但丢失「活页收录」语义且与已锁定的 URL 背景事实冲突——已锁定，不重开。
- **跟进机制**：低频率、零紧急；当 gsd-core 公告默认分支变更时由后续 quick-task 更新同一行（两半 URL 一处字符之差）。

## 4. 其他入计划前约束

- **git 提交规范**：上轮 quick 先例为单一原子提交 `gsd-quick 261216-g3h: <summary>`（0ee96e3）+ lead 侧后续 docs 提交；执行者用 `gsd-quick 261217-el9: add Listed-in-GSD-EoS-Registry cross-link to README (zh/en)` 形态即可 README 单文件。**push 一律由 lead 执行**（`origin` SSH 对本机 key 无效，需 `gh auth git-credential` 包装 HTTPS——PROJECT.md 推送纪律）。
- **CHANGELOG**：只在发布时刻更新（Phase 9/15 纪律）；README 单行属 docs 类微改，**不动** CHANGELOG（⑧ 已锁 `pkg.version === '1.25.0-1'` 与首条目等值，动它必红）。
- **禁改**：STATE.md / PROJECT.md / ROADMAP.md / REQUIREMENTS.md（编排器专有，deja 既定规则）；package.json / pins.json（⑥ 锁版本，零 bump 需求）；.planning/milestones/ 归档件。
- **双语纪律**：两半措辞语言判别的现有习惯（WR-05/IN-04）——zh 半中文散文 + 英文短语作识别名，en 半全英文；两半的链接 URL 逐字节相同。
- **锚定可选性**：本仓「文档新口径 ∘ 锚点钉死防漂」是惯例（⑰—㉓ 皆如此），但 quick-task 允许不做；若做，按 §2 ⑯ 的零旋转路径（追加进既有 test）或同步旋转 BUILD.md:16。

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | CLAUDE.md 不存在（沿用上轮 quick 结论，本轮未重新 glob） | header | 无实质风险；执行前 `ls CLAUDE.md` 一步确认即可 |

（其余全部结论为 `[VERIFIED]`，无待确认项。）

## Sources（本轮直接读取/执行）

- README.md 全文（L1-209）
- tests/docs-consistency.test.mjs 全文（L1-966，㉓ 结尾）
- BUILD.md:16（活体计数行）
- package.json（scripts/engines/version）
- tests/ 全目录清单 + 全测试文件对 README 的 grep（只有上述 4 个内容无关引用）
- `curl` HTTP 200 探测（blob/next 收录页）
- 上轮 quick 先例档案：261216-g3h-RESEARCH.md / SUMMARY / git log 0ee96e3、4162579
