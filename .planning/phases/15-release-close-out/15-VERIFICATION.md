---
phase: 15-release-close-out
status: draft
note: "phase 未完——15-02/03 待执行后由 lead 统一判定是否关闭;本文件记录 15-01 的独立复核(verifier)结果。"
---

# Phase 15 — VERIFICATION

## 15-01 独立复核轮（2026-12-14）

**Verdict：通过（附 1 条必须随 15-02 处置的证据册一致性修正 + 3 条记账注记，均不阻塞 15-02 开工）。**

**执行形态（如实声明）**：本复核由 lead 单独委派的独立 verifier 在**单会话内联**完成（无子代理）：全部判据从现场重推（现场命令/现场重算/现场重跑），未采信执行者口述；新增 verifier 证据 2 件落 /tmp/gsd15-evidence/（`verifier-15-01-fullsuite.stdout`、`verifier-15-01-rowprobe.stdout`，未入 index.sha 自索引——index.sha 是执行者波界产物）。复核时 HEAD=8653db7、工作树 porcelain 干净。

### 判据 1 — CI 修复片三文件 + 双形态探针（全绿）

- `tests/run-gates.sh`：`EXPECT="${GATE_C_EXPECT_SKILLS:-73}"` 恰 1 处（:99）；`GATE_C_EXPECT_SKILLS` token 恰 3（:17 头部注释 / :85 段注释 / :99 赋值）；比较形态 `[ "$TOTAL" != "$EXPECT" ]` + `echo "gate C failed: expected $EXPECT skills, found $TOTAL"`（:100-101）；gate C 每文件 1× 循环体（for..done 11 行）与 `8653db7^` **逐字节一致**（awk 区间提取 diff 为空）；8653db7 单文件 stat 9 insertion/4 deletion；工作树 == 提交字节（git diff 8653db7 为空）。
- `.github/workflows/compat-matrix.yml`：「build + gates」步 env 键行号 97 > run 键行号 93（键位 = compat-matrix.test ⑦ 载荷面守恒）；值串 `GATE_C_EXPECT_SKILLS: ${{ matrix.gsd == '1.24.0' && '72' || '73' }}` 逐字在场（:97）。
- `BUILD.md`：:87（gate C 失败口径）/ :111（gate C 契约行）已按注入口径同步；:16 旋转见判据 4；:29 在 8653db7 diff 面外（零差分）。
- 双形态探针现场复跑（与 11-fix-probes.log 同形）：① 默认（73 树不设 env）exit 0 + `gates: all passed (A/B/C)`；② 同树注入 `GATE_C_EXPECT_SKILLS=72` exit 2 + `gate C failed: expected 72 skills, found 73`；③ verifier 自建 fixture72（产品 73 树复制后删 gsd-autopause → 72 份）注入 72 exit 0、未设 env exit 2 + `gate C failed: expected 73 skills, found 72`。fixture 与诊断路径已清理。

### 判据 2 — 门 ①-⑧ 关键等式重放（现场重推）

- ① `node build/lib/check-pins.mjs --offline` 现场 exit 0 + `pins: all consistent (line dsh022)`。
- ⑦ naming-check **修订后双层**（lead 修订 9babc70）现场 PASS：文法层 `parseVersion('1.25.0-1')`→`{gsd:'1.25.0',rev:1,line:null}`、`parseVersion('1.24.0-1.dsh022')`→`{gsd:'1.24.0',rev:1,line:'022'}`、`parseVersion('1.25.0-1.dsh022')`→`{gsd:'1.25.0',rev:1,line:'022'}`；策略层 `validateVersion('1.25.0-1.dsh022',pins)===false`（白名单拒绝 hybrid）、`validateVersion('1.25.0-1',pins)===true`——与修订后 plan ⑦ verify 块逐字同核，exit 0。
- ⑧ 08-prepack.log:67-68/171-176 证据行：`gates: all passed (A/B/C)` + `copied 77 trees` + `injected notes into 73 skills (73 total)` + `ℹ tests 102 / pass 95 / fail 0 / skipped 7`。
- 候选双哈希（node:crypto 现场复算 `/tmp/gsd15-evidence/dsh-gsd-1.25.0-1.tgz`）：**sha1 = c1818d3ac65a3c02b85ddf04fa339d3732708aea、sha512 = 0f95fb21fbb1dc6fd8ea3fe8a8e36303b6ae85ae21047c73eb2517a2d47ab4359b2a01c9de90a872520854255aedbcb1b476cb9b2fba84777f896b40de3cff1d**，== 在场 candidate.shas 两行（40/128 hex）→ candidate.shas ↔ 候选 tgz **字节自洽**。
- dry-run-interlock：现场对在 tgz 重新列表化（1002 行）与 dryrun.files cmp 恒等 → `dry-run-interlock: PASS (1002 paths both sides)` 证据内自洽。
- home-before.fp：`764e9e555b50a95adb395bf40cd67ca7c9e6db4e`；现场重算真实 `~/.dsh` 指纹 equals 盘文件（before==after）。
- index.sha：46 行现场 `shasum -a 256 -c` 全 OK（零不匹配）。
- 纯性守卫 rehearsal（09-purity-rehearsal.log）：①② trivially PASS、③ 如实命中未提交三源改并报「发布中止」——形态成立非空心绿。

### 判据 3 — 全量测试终值二次复跑（现场真跑，must）

`node --test --test-concurrency=1 tests/*.test.mjs` **exit 0**：`ℹ tests 102 / pass 95 / fail 0 / skipped 7`（duration 7.6s）；`✔ 真实构建` 在场（1 次）；skip 7 条身份全部 uat-harness ①-⑦，理由条第 1 命中即 `live UAT requires: DSH_UAT_LIVE is not 1 …`（DSH_UAT_LIVE 未设档）——与 02-skip-identity.txt 分档（DSH_UAT_LIVE 7 / 宿主缺席 0 / 其它 0）互证，任何 skip 未记 pass。落 /tmp/gsd15-evidence/verifier-15-01-fullsuite.stdout。

### 判据 4 — BUILD.md:16 三方闭合（现场核）

- 本地子句现文案 `本地 95 pass / 7 skip（2026-12-14 全量实测；…` == 判据 3 实测；CI 子句 `CI 含宿主包 95 pass / 7 skip【…P=95+0、K=7−0…】` 算术同核（宿主缺席分档=0）。
- 形态三锁：行首锚 `# 每波可重跑测试` 在位；`预期 102` 全文恰 1；`N/N` 同值对恰 1。
- ⑯（判据 3 同跑内）`BUILD.md 的活体套件计数自校验：预期 N 等于 tests/*.test.mjs 顶层 test( 注册行总数` PASS；build-docs-rotation ① `1.24.0 恰 1 且恰为回滚全字面` PASS（现场 `grep -oF 1.24.0 BUILD.md | wc -l` == 1，命中 :202 回滚行）→ 本地/CI/⑯ 三方闭合。

### 判据 5 — plan 三类偏差逐条 verdict

1. **① Task 1 头部注释 token=3 + BUILD.md:87 避让 `1.24.0` 字面：认可。** 现场核：run-gates.sh `GATE_C_EXPECT_SKILLS` 恰 3（plan 正文 4 处理论值让步于 verify 门，注释面无功能面）；BUILD.md:87 以「`GSD_VERSION` 取上一引擎档构建」改写计划 C 段含 `1.24.0` 的句子——语义等价（上一引擎档 = 1.24.0 回归档格），且 rotation ①「1.24.0 恰 1」活门在判据 3 现场 PASS，未引入新漂移。两者均在 PLAN-CHECK Lead Amendment 显式确认。
2. **② ④ `--prefix` 旗标 + ⑤ 先装声明 peer 的环境适配：认可（未发现 unsupported 记成 pass）。** ④：`npm_config_prefix` 环境形态在 npm 12.2.3 被静默忽略（task2-c.sh 头注 + 首次红档已记录），执行者改 CI 同款 `npm install --prefix`（compat-matrix.yml:66 逐字同款），判据串不变（exit 0 + `row-probe: all 2 rows load under dsh 0.2.2-rc.5`）；**verifier 独立复跑 exit 0**（verifier-15-01-rowprobe.stdout，:1033 标记行）。⑤：profile 六庭在判据 home 补装声明 peer `@deepseek-ai/dsh-tools@0.2.2-rc.5`（生产 web profile 同层由宿主运行时供应的镜像拓扑）；六庭全部断言**已装字节**（dump 1+1 / installed 1.25.0-1 / skills 73 / gsd-core VERSION 1.25.0+identity 双锚 / tool-surface 六键+注册函数 / hook 三信封），唯一 live 读数庭如实降级（`downgraded (no key)`，不判红）。plugin-add 输出中「9 peer dependencies have issues / Packages awaiting approval」为 pnpm 提示面，未掩盖成 pass。
3. **③ ⑦ lead 修订面（文法/策略双层）：执行一致。** 判据 2 现场按修订后双层全 PASS；gate-order.log 内 `FAIL: hybrid forbidden form accepted …` 一行是修订前旧门的如实留痕（其后 [step ⑦] PASS 为修订后重跑），与 9babc70/Lead Amendment 叙述吻合；任务脚本 task2-c.sh 内仍存的旧断言属历史档案（SUMMARY 偏差 4 已报 lead）。

### 判据 6 — registry 前态链（现场重查）

`npm view dsh-gsd dist-tags.latest --registry https://registry.npmjs.org/` == `1.24.0-1.dsh022`；`versions --json` 恰 4 项 `["0.0.0-stage","1.20.1-1.dsh022","1.23.0-1.dsh022","1.24.0-1.dsh022"]`（据此已发布即作废的红线未触发）且 `1.25.0-1` 缺席——与 00-ready-state.log（14:31Z）逐项一致。pkg.version 现场 == `1.25.0-1`。

### CI 观察（2026-12-14 晚）

`gh run list --limit 3 --json databaseId,headSha,status,conclusion`：8653db7 对应 **run 49315598497，status=completed，conclusion=success**。`gh run view 49315598497 --json jobs`：七格（D-03 矩阵）conclusion **全部 success**，含回归档格 `compat-matrix (0.2.2-rc.5, 1.24.0, install-ok)`——env 注入在 CI 真实构建 72 树 + gate C 期望 72 全链坐实；无 in_progress 格，无失败格。修复前的红灯 run 49258322465（headSha dba4044）conclusion=failure（与 PLAN-CHECK CI 实况锚一致）。**15-02 的 CI_GREEN_SHA 可取 8653db7。**

### 出口件（verdict=通过 附条件）

1. **【必须随 15-02 处置】SUMMARY §三 两行候选哈希与在场候选不一致。** SUMMARY（8653db7）§三引 `sha1=d1b6b4c8…` / `sha512=d23b295d…`，而在场 `/tmp/gsd15-evidence/dsh-gsd-1.25.0-1.tgz` 与 candidate.shas 均为 `c1818d3a…` / `0f95fb21…`（见判据 2，node:crypto 现场复算）。成因：verify 阶段按计划重跑 prepack+pack 产生新字节候选，后一次 pack 覆盖了前一次产物，SUMMARY 未回同步。**证据链权威 = candidate.shas 文件**（与 tgz、interlock、index.sha 三方自洽）；15-02 leg 3 与 RELEASE 引用哈希面必须以 candidate.shas 现值，并随 15-02 补一条 docs 修正提交改写/删除 SUMMARY §三 引号值。复现：`node -e "const{createHash}=require('node:crypto');const b=require('fs').readFileSync('/tmp/gsd15-evidence/dsh-gsd-1.25.0-1.tgz');console.log(createHash('sha1').update(b).digest('hex'));console.log(createHash('sha512').update(b).digest('hex'))"`。
2. 【记账注记】SUMMARY「证据册 43 文件」为起草时口径；终态 index.sha 46 行（46 文件，现场全 OK）——同随上述 docs 修正一并更新。
3. 【记账注记】task2-c.sh 内 ⑦ 旧断言体（pre-amendment）留档于证据脚本，与修订后 plan 不一致但属已披露历史；15-02 若复用该脚本须按修订后 ⑦ 替换。
4. 【记账注记】fixture72 沿证据路径已清理（verifier 自建 fixture 亦已清理）；verifier 新增证据 2 件不计入 index.sha（独立复核产物）。

*15-01 独立复核轮 · verifier 结论 2026-12-14 · 由 lead 统一判定 phase 关闭*
