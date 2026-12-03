---
phase: 12-release-uat
fixed_at: 2026-12-03T01:23:00Z
review_path: .planning/phases/12-release-uat/12-REVIEW.md
iteration: 2
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 12: Code Review Fix Report（迭代 2 · CR-01 单 finding 收口）

**Fixed at:** 2026-12-03T01:23:00Z
**Source review:** .planning/phases/12-release-uat/12-REVIEW.md（收敛复评：唯一未收敛 finding = CR-01）
**Iteration:** 2

**Summary:**
- Findings in scope: 1（CR-01，重开后的唯一 finding）
- Fixed: 1
- Skipped: 0

## Fixed Issues

### CR-01: ⑤ 字节级主判式按构造不可满足 → 重写为 v2.0 裁定的 content 三腿比较器

**Files modified:** `docs/RELEASE-1.24.0-1.dsh022.md`
**Commit:** 7415415（`fix(12): CR-01 step-5 sentinel-normalized content comparator`，只经 `gsd_run query commit --files docs/RELEASE-1.24.0-1.dsh022.md`）

**Applied fix（第 ⑤ 步重写形状）:**
1. **删除**：候选 tgz sha1 == registry dist.shasum 的字节级主判式整体移除；「重跑后重建 candidate.shas」及其余同源自洽对照表述（candidate.shas 双行重算、`$CANDIDATE` 字节比对）全数删除——文件内 `CANDIDATE=`、`重跑后重建`、`sha1 match` 现均为 0 处（守卫实跑核实）。
2. **三腿替换**（清单第 ⑤ 步现 = 可执行命令块）：
   - 腿1 registry 自洽：`npm view … dist.shasum` 与 `npm pack` 下载 registry tgz 的 sha1 判等（只证发布物自身一致，不作防篡改判据；`--registry` 显式给出）；
   - 腿2 反篡改主判式：`git worktree add --detach <CI_GREEN_SHA 检出树>` → 同一条 prepack 构建链重打包 → 与 registry tgz 双解包 → 每构建随机哨兵 `GSD_[A-Z_]*_END_[0-9a-f]{32}` 归一化后逐文件 diff 必须 0（先文件表 diff，再归一化树 `diff -r`；配方溯源 09-VERIFICATION.md:56 与 PROJECT.md:97）；
   - 腿3 结构同构：entries=990 / top-level=15 三方互核（registry 包、本地 CI-green 重打包、12-02 存档 `candidate-stats.txt` / `dry-run-interlock.txt`；v2.0 先例 = 985 文件，本版 = 990 entries 实测口径，公式在真实 tarball 上逐字实跑验证）。
   - 每条腿失败 `exit 1`；成功路径清理 `git worktree remove --force` + 临时树；失败路径临时树保留取证。
3. **脚注**：新增「注（项目裁定，非弱佐证）」——哨兵归一化 diff = 人类裁定的 accept-content-comparator 防篡改主判式，非弱 fallback；tar 级字节等值因构建 nonce 按构造不可达已移出判据；温热构建状态连续重打包复用同一 nonce 时判定不变。
4. **其余步骤字节恒等**：①②③④⑥⑦⑧⑨⑩ 及附注与 `b9985dd` 文本逐字节一致（本轮 diff 只落第 ⑤ 步区段）；10 步结构、显式 `--registry` 命令 6 处、`--target <发布树 sha>` 恰 1 处均保持。

**迭代-2 证据表（正/负分支实跑；都在主 checkout：`workflow.use_worktrees=false` → `wt="."`）:**

| 分支 | 判定对象 | 实测 | 结果 |
|---|---|---|---|
| **负向（失败模态钉死）** | doctored fixture：同一树解包后对**单一非 nonce 文件** `package/index.js` 追加 2 行 `// CR-01 negative probe…`，其余 989 文件不动 → 跑腿2 同一套归一化-diff 判式 | `diff -r Fn Bn` 精确只报 `index.js` 一处；**腿3 计数仍 entries=990 / top-level=15（绿）**——证明「只查计数」漏报的内容篡改被腿2 抓到 | **red（expected）** ✔ |
| **正向（两独立构建）** | 同一棵树两次真实 prepack 构建（构建#1 ~08:58、构建#2 ~09:05，均含 build.mjs + 全量套件，exit 0） | #1 sha1 `20f0fc94…5ba1`、4,949,783 B、nonce `8e14bb11777d355d0bf2de49a77abd89`；#2 sha1 `d617b69c…349c`、4,949,803 B、nonce `2404ee4f0402849c83f23c3b0d4392e4`。原始树 diff 恰 61 文件不同（全部为 nonce 文件）；**归一化后 `diff -r` = 0**，990/990 文件表同构 | **green（diff 0）** ✔ |
| 反证（字节门自证不可行） | UAT 候选 vs 任一新构建 | 候选 `84c34474…`（4,949,752 B，nonce 39bdbbc…）≠ 上面两个新构建字节——发布执行日字节级主判式必然 false-red | 旧判式按构造恒红 ✔ |

**Verification:**
- Tier 1：重读整文件；第 ⑤ 步新块在场、其余步骤与 edit 前逐字一致；字面守卫实跑（steps=10、forbidden 串 0 处、`--target <发布树 sha>` 恰 1）。
- Tier 3（.md 无语法器）：对清单命令块做可执行烟测——腿3 全部命令逐字在真实 tarball 对（构建#1/#2）上实跑（entries 990/990、top 15/15、存档互核 PASS）；腿2 归一化判式经正/负分支实跑（见证据表）。腿1 需 registry 实时读数，发布执行日方可全链实跑（命令同 ④ 的口径已逐字给出）。
- Quick 门：`node --test --test-concurrency=1 tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` → **25 pass / 0 fail**；`node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`。
- 全量套件（终态一次）：`npm test` → **ℹ tests 99 / ℹ pass 92 / ℹ skipped 7 / ℹ fail 0**（exit 0；BUILD.md:16 活体计数 99/0 未动）。
- 取证留存：/tmp/cr01-proof2.xJ4hC5/（构建#2 + 负向 fixture + 归一化树）、/tmp/cr01-proof.oAL1FP/（构建#1，nonce 8e14bb…）。

## Verification & environment notes

- **运行位置（#2825 记录）**：主 checkout（`workflow.use_worktrees=false` → `wt="."`，无临时 worktree/分支/哨兵/cleanup 尾）；分支 `main`。
- **nonce 温热复用现象（如实记录）**：同一构建状态温时连续 prepack 复用 install 面同一 nonce（本轮 08:5x 两次 pack 同 nonce `8e14bb…`；清理 `.gsd-build-tmp` 后另两次同 nonce `2404ee…`）；跨状态面（如 12-02 候选 `39bdbbc…`）nonce 不同。**无论 nonce 复用与否，哨兵归一化比较器判定不变**——正向分支用两个 nonce 真正不同的真实构建交叉验证得 diff 0（已录入证据表）；该现象亦已写入清单第 ⑤ 步脚注。
- **提交纪律**：仅 `gsd_run query commit "fix(12): CR-01 step-5 sentinel-normalized content comparator" --files docs/RELEASE-1.24.0-1.dsh022.md` 一条（hash `7415415`），零其他 git 操作。既有未提交面（` M .planning/STATE.md`、` M 12-VALIDATION.md`、untracked `12-REVIEW.md`/`12-REVIEW-FIX.md`/`12-AUTO-DECISIONS.md`/`12-SECURITY.md`）全程未触碰。本报告**未提交**（编排器负责）。
- 迭代-1 报告（6 findings：WR-01..04 + IN-01..02，commits eb2fe73/990af72/f76d8fb/7adce02/0f937c5/b9985dd）被本迭代-2 报告取代；WR-01 的字节级主判式即 CR-01 前置形态，其重开修复即为本报告 Commit 7415415。

---

_Fixed: 2026-12-03T01:23:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
