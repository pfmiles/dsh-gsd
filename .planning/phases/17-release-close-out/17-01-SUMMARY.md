---
phase: 17-release-close-out
plan: 01
subsystem: release
status: complete
duration: 20min
completed: 2026-12-27
actuals: { tasks: 3, commits: 0 }
key-files:
  modified: [BUILD.md]
  created: [.planning/phases/17-release-close-out/17-01-SUMMARY.md]
requirements-completed: [PUB-01]
---

# Phase 17 Plan 01: 发布前取证最薄全链 Summary

**门序 ①-⑧ 串行单程全绿（102/93/0/9 与 Phase 16 三方基线同值 + skip 9 条逐条分档 2/2/5）→ ⑧ 单次 prepack 候选字节自证（1035 entries / 15 top / dry-run interlock PASS）→ ⑦ profile 实装六庭全 PASS → BUILD.md:16 回填（本地 93/9 + CI 算术 95/7，总数 102；F-16-01 closed）→ 纯性守卫 rehearsal 坐实守卫③有齿。tracked 增量恰 1 处（BUILD.md）+ SUMMARY；零 git 写。**

## 一、就绪锚 + 门序 ①-⑧ 结果（gate-order.log / 17-01-00-ready.log 起）

- **就绪锚（①）**：三旁路键（GSD_BUILD_SOURCE / GSD_TARBALL / GSD_PACKAGE_DIR）全未设；`node build/lib/check-pins.mjs --offline` exit 0 + `pins: all consistent (line dsh022)`；package.json version == `1.26.0-1`；registry 只读面（全部显式 `--registry https://registry.npmjs.org/`）latest == `1.25.0-1`、versions == `["0.0.0-stage","1.20.1-1.dsh022","1.23.0-1.dsh022","1.24.0-1.dsh022","1.25.0-1"]` 恰 5 项且 `1.26.0-1` 缺席（发布前态完好，逐字实录于 17-01-00-ready.log）。**PASS**
- **② 全量**：`node --test --test-concurrency=1 tests/*.test.mjs` exit 0，**tests 102 / pass 93 / fail 0 / skipped 9**，`✔ 真实构建` 在场——与 Phase 16 三方基线（16-03-npmtest.stdout / 16-review-r0 / 16-verify）逐数同值，零漂移。**PASS**
- **③ build-smoke 专跑** exit 0：pass 2 / skipped 0 / fail 0（无 skip = 真跑证据在场）。**PASS**
- **④ row-probe** exit 0 + `row-probe: all 2 rows load under dsh 0.2.2-rc.5`（一次性 mkdtemp 隔离宿主树 `@deepseek-ai/dsh@0.2.2-rc.5` + pnpm@9.15.9，canonical 安装；用毕即删。环境注记：本机全局宿主为 0.3.0-rc.4，不属本轮矩阵实测面）。**PASS**
- **⑤ plugin-boot + bridge-gate** exit 0、fail 0；实录 5 tests / 3 pass / 2 skipped（plugin-boot ①③ host skip ×2 + bridge-gate ①② 真跑 pass ×2，与 16-03 基线形态同）。**PASS**
- **⑥ pack-contents** exit 0：pass 4 / fail 0。**PASS**
- **⑦ 命名机判** `naming-check: PASS`：`parseVersion('1.26.0-1')` == {gsd:'1.26.0',rev:1,line:null}；`parseVersion('1.25.0-1.dsh022')` == {gsd:'1.25.0',rev:1,line:'022'}；`parseVersion('1.26.0-1.dsh022')` == {gsd:'1.26.0',rev:1,line:'022'}（杂交串文法层合法）；`validateVersion('1.26.0-1.dsh022',pins) === false`（策略层白名单拒绝）；`validateVersion('1.26.0-1',pins) === true`；发布门不接线 validateVersion。**PASS**
- **⑧ prepack 单次** exit 0：`gates: all passed (A/B/C)` + `copied 77 trees` + `rewrote paths in 315 files` + `injected notes into 73 skills (73 total)` + 内嵌全量 **tests 102 / pass 93 / fail 0 / skipped 9**（与 ② 实测量逐数一致）。**PASS**（候选唯一字节源 = 本次单次 prepack；全程零二次构建。）

## 二、skip 身份逐条（17-01-02-skip-identity.txt，9 条全归因，任何 skip 不记 pass）

| 档 | 条数 | 身份 |
| -- | -- | -- |
| 宿主包缺席 | 2 | plugin-boot ①③（`# host packages (@deepseek-ai/dsh-*) are not installed — neither via DSH_INSTALL_DIR nor in this checkout`） |
| DSH_UAT_LIVE 未设 | 2 | uat-harness ① UAT-04 commit 三段 / ② UAT-04 injection 扫描（`# hook UAT requires: DSH_UAT_LIVE is not 1`） |
| live 三前置 | 5 | uat-harness ③ UAT-01/INST-01、④ INST-02..05、⑤ UAT-02/UAT-03、⑥ UAT-05、⑦ UAT-06（`# live UAT requires: DSH_UAT_LIVE is not 1 \| DEEPSEEK_API_KEY is not in the process env \| no single tarball`） |

分档和 == 全量 skip 数 == 9（rows=9 / classified=9 / host=2 / hook=2 / live=5，verify 门 PASS）。

## 三、候选自证（唯一字节源 = ⑧ 单次 prepack → /tmp/gsdupg-evidence/）

- 候选 tgz：`/tmp/gsdupg-evidence/dsh-gsd-1.26.0-1.tgz`（18.1MB 级；`npm pack --ignore-scripts` 单次，prepack 未二次触发——fileCount 实测 1035 与 entries 一致）。
- **candidate.shas**（40/128 hex 两行，权威候选册，任何哈希引用以本文件现值为准）
  - `56da81b7442667e23b5411ad93a592c0663fbfa0  /tmp/gsdupg-evidence/dsh-gsd-1.26.0-1.tgz`
  - `ab96b901b6086b9de11d37b8e5b03414c6aec0914cdf7250714c98096cfbc1e1e229e12a0db7e9cf5726d37cc951e7f04c83e6e0cab0c5d47e40bd123a4aba9e  /tmp/gsdupg-evidence/dsh-gsd-1.26.0-1.tgz`
- **candidate-stats.txt（只实测，零死锚）**：`entries=1035` / `top-level=15`。
- **dry-run-interlock**：`dry-run-interlock: PASS (1035 paths both sides)`——`npm pack --dry-run --json --ignore-scripts`（显式 --ignore-scripts，不触发第二次构建）files[] 与真实 tar 清单（剥 package/ 前缀 + LC_ALL=C sort）cmp 恒等。

## 四、⑦ profile 六庭（实装判据环境 = 一次性 mkdtemp；17-01-07-profile.log）

- 环境：`DSH_HOME=mktemp /tmp/dsh-uat-XXXX`，`unset DSH_PROFILE DSH_PROFILE_DIR`，`NO_COLOR=1`，`dsh plugin --profile p add "file:/tmp/gsdupg-evidence/dsh-gsd-1.26.0-1.tgz"` exit 0（exit 不作判据，六庭是真值）。
- ① dump 两 row 各恰 1：`- id: gsd` ×1 / `- id: gsd-hooks-bridge` ×1。② installed package.json version == `1.26.0-1`。③ skills `gsd-*` == **73**。④ `gsd-core/VERSION` == `1.26.0` + `runtime-identity --raw` == `{"packageName":"@opengsd/gsd-core","version":"1.26.0"}`（双锚）。⑤ context-budget-tool.js import 成功 + OUTPUT_SCHEMA 六键（available/level/source/usedPct/pressureTokens/contextWindow）+ registerContextBudgetTool 函数 → `tool-surface: PASS`。⑥ hook live probe：exit 0 + `"hookEventName":"PostToolUse"` + `GSD config reloaded` + `runtime: standard`（三信封）。
- **六庭全 PASS**。真实 `~/.dsh` 只读指纹 `eb4726ee9debd0953c176fb0d3c223e1bca12a86` before == after（home-before.fp 先落盘后探针）；仓内零 tgz（非豁免扫描 0 + `git ls-files '*.tgz'` == 0）。

## 五、BUILD.md:16 回填 + 纯性守卫 + IN-01

- **BUILD.md:16 回填（F-16-01 closed）**：本地子句 `本地 95 pass / 7 skip（2026-12-14 全量实测…）` 活体段 → **`本地 93 pass / 9 skip（2026-12-27 全量实测；plugin-boot ①③ 宿主包缺席 2 条 + uat-harness hook/live 档 7 条 = 9 skip 逐条分档见 17-01 证据册）`**；CI 子句 → **`CI 含宿主包 95 pass / 7 skip（算术口径 P=93+2、K=9−2：CI 实装宿主包 plugin-boot ①③ 翻 pass，DSH_UAT_LIVE 档 7 条与 CI 同值）`**，【15-01 2026-12-14 按 ② 实测旋转…】历史注记按计划「历史注记面挂 2026-12-14 标签保留」口径原样保留；行首锚 `# 每波可重跑测试` 与 `预期 102` 活体令牌不动。
- **形态三锁**：`预期 <数>` 全文恰 1（= 预期 102）· `<n>/<n>` 自对恰 1（= 102/102）· 同值；`build-docs-rotation + docs-consistency` 复跑 **exit 0（28/28）**。终值口径：**本地 93/9 + CI 算术 95/7，总数恒 102**。
- **纯性守卫 rehearsal（17-01-purity-rehearsal.log）**：CI_GREEN_SHA = 本波 HEAD `fdf0226f9eef2261452d61d2f847f75da3cc176a` 实跑 17-02 逐字三断言——守卫①② trivially PASS（== HEAD、空差分）、守卫③ **如实命中本波未提交 ` M BUILD.md` 并报告 发布中止**（守卫看得见漂移、非空心绿）。这就是 rehearsal 要证的面；17-02 在波界提交后同一守卫必须全 PASS 才可 publish。
- **IN-01 复记**：发布门不接线 validateVersion；混合形态 `1.26.0-1.dsh022` 被 LEGACY 策略层拒绝、`1.25.0-x` 回归轴放行口径不变（只复记，不接线）。
- **证据册**：`/tmp/gsdupg-evidence/`（17-01- 前缀 16 份日志/清单 + candidate.shas / candidate-stats.txt / dry-run-interlock.txt / dryrun.* / gate-order.log / home-before.fp / 候选 tgz），末尾 `index.sha` sha256 自索引（≥16 行）；全部不入 git。独立 verifier 判定面就此移交。

## Deviations / Residual

1. **skip-identity 行形态**：plan 行动字面「case名 | 用例名 | 分类」（3 字段）与 verify 门「' | ' 恰 9 次」冲突——按验证门胜出（15-01 偏差 1 同判），落 `用例名 | 分类` 两字段 ×9 行。
2. **④ 用 `--prefix "$HT/host"` 旗标**：npm 12 静默忽略 `npm_config_prefix` 环境形态（15-01 偏差 3 实测结转），安装不污染仓 node_modules。
3. **profile ⑤ 声明 peer 复位**：一次性判据 home 内 `file:` tgz 安装不携带声明 peer `@deepseek-ai/dsh-tools@0.2.2-rc.5`（生产 web profile 同层由宿主运行时供），判据 home 先向 canonical registry 装回该 peer 再跑 import 六审（15-01 偏差 5 同判；plan 六庭 verify 门字面下 import 机械缺失 peer → §9 按契约意图等价改判据，产物字节零触碰，17-01-07-profile.log 内两轮留痕）。
4. **buildmd16 verify 门机械 bug**：`grep -oF '预期 102' "$L"` 把行内容当文件名（任何未改行都会 grep 报错）→ 按契约意图等价改 `printf '%s\n' "$L" | grep -oF '预期 102'` == 1；文件面 `预期 <数>` 恰 1（值 102）与 `102/102` 自对恰 1 由同门另两项独立复核（§9 记录）。
5. **仓内零 tgz 扫描豁免**：gitignored `.build-cache/`、`.gsd-build-tmp/` 为构建链预置缓存档（15-01 偏差 6 口径）；不变式以 `git ls-files '*.tgz'` == 0（tracked 零）+ 非豁免扫描 0 双锚。
6. **预存未跟踪规划件**：`.planning/estimation-calibration.json`（规划波产物，非本执行者创建）在 porcelain 全量面内；truth 口径 `git status --porcelain -- ':!.planning'` == 恰 ` M BUILD.md` 全净。summary-gate 字面窄正则（仅豁免 17-release-close-out/*.md）会对该预存件误红——以 must_haves truth 字面为准。
7. **registry versions 值面逐字录档**：世代值实际带 `.dsh022` 后缀（`1.20.1-1.dsh022` 等，`1.25.0-1` 无后缀），判据项（恰 5 且无 `1.26.0-1`）全部满足，无漂移。
8. **Residual**：执行机 node v26.15.1 / npm 12.2.3（与 Phase 16 三方基线同一台机、同一宿主环境，102/93/0/9 逐数复现）；全局宿主 0.3.0-rc.4 不属矩阵实测面（环境注记）；CI 复核归 17-02 硬闸（本波零 git 写，波界推送后新 run 绿判定照双形态现场读回）。

---

*Phase 17-01 · 完成 2026-12-27 · 零 git 写，提交由编排器波界原子执行*
