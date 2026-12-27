---
phase: 17-release-close-out
verified: 2026-12-27T16:55:00+08:00
status: passed
score: "32/32 must-haves verified (17-01 11/11 = 8 truths + 3 prohibitions; 17-02 10/10 = 6 + 4; 17-03 11/11 = 7 + 4) + review clean + git/§11 axes"
covered_files: [".planning/MILESTONES.md",".planning/PROJECT.md",".planning/phases/17-release-close-out/17-01-PLAN.md",".planning/phases/17-release-close-out/17-01-SUMMARY.md",".planning/phases/17-release-close-out/17-02-PLAN.md",".planning/phases/17-release-close-out/17-02-SUMMARY.md",".planning/phases/17-release-close-out/17-03-PLAN.md",".planning/phases/17-release-close-out/17-03-SUMMARY.md","BUILD.md","CHANGELOG.md","docs/dshmarket/README.md"]
covered_digest: "v4:sha256:e004fb5ed584e12c3ca242a6a843f0b3896017a41176c81f5cd6fcaff9e9de91"
behavior_unverified: 0
overrides_applied: 0
note: "独立 verifier（p17-verifier）单会话内联完成；全部关键等式现场重推（现场命令/现场回读/现场重算），不采信 SUMMARY 自述。发布面（npm publish / GitHub Release）已由 17-02 完成且本文件现场复读确认；milestone-2.3 注解 tag 与最终 push 归还编排器（Residual）。verifier 证据 17-verify-* 落 /tmp/gsdupg-evidence/，不入 executor index.sha（15-VERIFICATION 先例）。"
---

# Phase 17 — VERIFICATION（独立 verifier，无人值守轮 N=14）

**Verdict：PASSED。** 三波 must_haves 32/32（17-01 11 / 17-02 10 / 17-03 11）+ code review 收敛 clean + git/§11 现场轴如实记账。执行形态如实声明：本复核由 lead 委派的独立 verifier 子代理（gsd-verifier 角色，与 executor/reviewer 不同会话）完成，全部判据现场重推；判定时 HEAD=d61a8b2、工作树 porcelain 干净、origin/main=3b1d5bb（本 wave 5 提交未推，归编排器）。

## PUB-01（17-01）逐判据

| ID | 判据 | 判定 | 现场证据 |
| -- | -- | -- | -- |
| R-17-01 | 就绪锚：check-pins + pkg.version + 旁路键 | satisfied | 现场重跑 `node build/lib/check-pins.mjs --offline` exit 0 + `pins: all consistent (line dsh022)`；`require('./package.json').version` == `1.26.0-1`；GSD_BUILD_SOURCE/GSD_TARBALL/GSD_PACKAGE_DIR 全未设 |
| R-17-02 | registry 前态重读 | satisfied | 发布已发生故现场前态不可再读，改从证据册重读：17-01-00-ready.log 与 17-02-registry-prestate.log 双录 `latest=1.25.0-1`、versions 恰 5 且无 1.26.0-1（显式 canonical）；live registry 现态 latest=1.26.0-1/versions=6 与发布后态一致 |
| R-17-03 | 全量 102/93/0/9 + skip 身份逐条 | satisfied | verifier 现场重跑（17-verify-npmtest.stdout）：exit 0、tests 102 / pass 93 / fail 0 / skipped 9、`✔ 真实构建` 在场；skip 9 条逐条分档 宿主包缺席 2 / DSH_UAT_LIVE 未设 2 / live 三前置 5 == 9（17-01-02-skip-identity.txt），任何 skip 未记 pass |
| R-17-04 | ③ build-smoke / ④ row-probe / ⑤ plugin-boot+bridge / ⑥ pack-contents | satisfied | 现场重跑：③ 2/2/0/0；④ mkdtemp 隔离宿主 0.2.2-rc.5 exit 0 + `row-probe: all 2 rows load under dsh 0.2.2-rc.5`；⑤ exit 0 fail 0（5 tests / 3 pass / 2 skipped 基线同形）；⑥ 4/4/0/0 |
| R-17-05 | ⑦ 命名机判（parseVersion 双形态 + validateVersion 策略层，发布门不接线） | satisfied | 现场重跑：`1.26.0-1`→{gsd:'1.26.0',rev:1,line:null}、`1.25.0-1.dsh022`→{gsd:'1.25.0',rev:1,line:'022'}、`1.26.0-1.dsh022`→{gsd:'1.26.0',rev:1,line:'022'}（文法层合法）；`validateVersion('1.26.0-1.dsh022')===false`、`validateVersion('1.26.0-1')===true` |
| R-17-06 | ⑧ prepack 单次 + 候选自证（fileCount 1035 ↔ candidate.shas） | satisfied | 17-01-08-prepack.log 载 `gates: all passed (A/B/C)` + `copied 77 trees` + `rewrote paths in 315 files` + `injected notes into 73 skills (73 total)` + ℹ 102/93/0/9；候选 tgz 现场 node:crypto 复算 sha1=`56da81b7…bfa0` / sha512=`ab96b901…ba9e` == candidate.shas 两行（40/128 hex）；tar 实测 entries=1035 / top-level=15；dryrun.files vs dryrun.tar cmp 恒等 `dry-run-interlock: PASS (1035 paths both sides)` |
| R-17-07 | ⑦ profile 实装六庭 | satisfied | verifier 以候选 tgz 现场完整重跑（mkdtemp home + file: tarball）：① dump 两 row 各恰 1（gsd / gsd-hooks-bridge）② installed 1.26.0-1 ③ skills 73 ④ gsd-core/VERSION 1.26.0 + runtime-identity `{"packageName":"@opengsd/gsd-core","version":"1.26.0"}` ⑤ tool-surface：OUTPUT_SCHEMA.properties 六键（available/level/source/usedPct/pressureTokens/contextWindow）在场 + registerContextBudgetTool 函数（peer 先 provisioning，15-01 偏差 #5 同判）⑥ hook live probe exit 0 + `"hookEventName":"PostToolUse"` + `GSD config reloaded` + `runtime: standard`；真实 ~/.dsh 指纹 eb4726ee… before==after；仓内 0 tgz（tracked 0 / 非豁免 0） |
| R-17-08 | BUILD.md:16 回填（93/9 + 95/7 = 102） | satisfied | :16 行首锚 `# 每波可重跑测试` 在位、`本地 93 pass / 9 skip（2026-12-27 全量实测…）`、`CI 含宿主包 95 pass / 7 skip（算术口径 P=93+2、K=9−2）`、`预期 102` 全文恰 1、N/N 自对恰 1（102/102）、15-01 2026-12-14 历史注记保留；现场重跑 build-docs-rotation+docs-consistency 28/28 exit 0 |
| R-17-09 | prohibitions + tracked 面 | satisfied | wave 提交零 tests/ 零注册行改动（17 全链 git 无 tests/* 触碰，on-crash-chain 零触碰）；零 token 入册；纯净性与工作树现场干净（porcelain 空） |

## PUB-02（17-02）逐判据

| ID | 判据 | 判定 | 现场证据 |
| -- | -- | -- | -- |
| R-17-10 | CI 硬闸七格 | satisfied | `gh run view 52076310795 --json jobs` 现场读回：status=completed、conclusion=success、headSha=3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec；七格 jobs 全 success（6×1.26.0 + 1×0.2.2-rc.5,1.25.0 回归档） |
| R-17-11 | 纯性守卫 + 凭据通道 + publish 回执 | satisfied | 17-02-purity-guard.log 三断言 PASS（CI_GREEN_SHA=3b1d5bb == 当时 HEAD）；17-02-token-check.log whoami=pf_miles1、零 token 值（publish/dry-run/token 三日志 `npm_[A-Za-z0-9]+` 扫描 0 命中）；17-02-publish.log 载 `+ dsh-gsd@1.26.0-1` + `Publishing to https://registry.npmjs.org/ with tag latest` |
| R-17-12 | 传播窗 + 三腿对照（重跑） | satisfied | live `npm view`：version/dist-tags.latest=1.26.0-1、versions=6、dist.shasum=df598b13b8bb024f59dbc3ddd0c8743484c25081；live `npm pack dsh-gsd@1.26.0-1` 下载件 node:crypto sha1 == dist.shasum（腿1）；registry tgz 解包 entries=1035 / top-level=15 == candidate 两值（腿3）；candidate↔registry 双解包哨兵归一化（GSD_NONCE）diff -r == 0 行（腿2）；dry-run-interlock PASS 行在场 |
| R-17-13 | GitHub Release 四字段 | satisfied | `gh api repos/pfmiles/dsh-gsd/releases/tags/1.26.0-1` 现场读回：tag_name=`1.26.0-1`、name=`1.26.0-1`、draft=false、prerelease=false、target_commitish=3b1d5bb…（全 40 位，== CI_GREEN_SHA）、published_at=2026-12-27T08:00:04Z；Release body 现场回读 == CHANGELOG dated 条目（中文在前 + 英文镜像，仅 ### Changed 4 bullet） |
| R-17-14 | 零动作面（不 deprecate / dshmarket 无 PR） | satisfied | live `npm view dsh-gsd@1.25.0-1 deprecated` 空、`1.26.0-1 deprecated` 空；`gh pr list --repo pfmiles/dsh-gsd` 零 PR |

## PUB-03（17-03）逐判据

| ID | 判据 | 判定 | 现场证据 |
| -- | -- | -- | -- |
| R-17-15 | CHANGELOG dated == 发布日、同发布日零改 | satisfied | `## [1.26.0-1] - 2026-12-27` 恰 1 且 == 17-02 实发日（2026-12-27）；CHANGELOG 最近触碰提交 = e648c68（Phase 16-03），Phase 17 git diff R==0；1.26.0-1 条目仅 Changed 4 bullet、无 Added/Fixed 空段、[Unreleased] 零 bullet |
| R-17-16 | PROJECT/MILESTONES 状态句翻「已发布」零冒充 | satisfied | PROJECT：Status `已发布 2026-12-27`、`dsh-gsd@1.26.0-1` ×4（≥2）、`Phase 17 已完成` ×1、旧句 `Phase 17 发布与收尾（待）` ==0、`默认 1.26.0` ×1 / `默认 1.25.0` ==0、Validated 含 UPG-01..03（Phase 16）与 PUB-01..03（Phase 17）两行；MILESTONES：首个 `## ` 段 == `## v2.3 GSD 1.26.0 追平 (Shipped: 2026-12-27)`、已发布 ×7、milestone-2.3 口径 + Closeout + 不 deprecate 在场 |
| R-17-17 | ROADMAP/STATE/REQUIREMENTS 只核 + 主 README/playbook 零触碰 | satisfied | `git status --porcelain` 六禁改面（ROADMAP/STATE/REQUIREMENTS/README/playbook/on-crash-chain）全空；on-crash-chain 最近触碰 6c79be9（Phase 10） |
| R-17-18 | F-16 三条终态 | satisfied | F-16-01：BUILD.md:16 只核闭环（R-17-08 同证据）；F-16-03：`git show 363d4f2 -- docs/dshmarket/README.md` 恰 1 删 1 增（1.25.0→1.26.0），现盘行 `@opengsd/gsd-core` 1.26.0；F-16-02：accepted-advisory 交接照录于 17-03-SUMMARY §四，tests/on-crash-chain.test.mjs 零触碰 |
| R-17-19 | §11 exit criteria + milestone-2.3 tag 口径在册 | satisfied | 现场：① latest=1.26.0-1 + shasum + 三腿（R-17-12）② Release 四字段（R-17-13）③ 远端 `refs/tags/1.26.0-1`→3b1d5bb 在场、milestone-2.3 404 缺席 == 预期（root）④ 17-03 终态 102/93/0/9（executor 17-03-final-suite.log + review final suite + verifier 自跑同值）⑤ audit→complete→cleanup 触发器在册 ⑥ origin/main=3b1d5bb vs 本地 HEAD=d61a8b2（未推=预期）⑦ deprecated 空 / 零 PR；tag 命令字面 verbatim 在 17-03-SUMMARY §五 |
| R-17-20 | review 收敛 | satisfied | 17-REVIEW.md R1 复评 0 critical / 0 warning / 0 info → status: clean（R0 0/2/0）；17-REVIEW-DISPOSITION open=0、fixed=2、accepted-advisory=0；WR-01→`c209331`、WR-02→`98b36df` 均在第一父链在场 |
| R-17-21 | git 工作树与 HEAD 链 + §11-⑥ | satisfied | 判定时 porcelain 全净；第一父链现场 == 指定序 fdf0226→3b1d5bb→e3981a9→363d4f2→c209331→98b36df→d61a8b2；§11-⑥ 现场读回：origin/main=3b1d5bb（== CI_GREEN_SHA）、refs/tags/1.26.0-1→3b1d5bb、milestone-2.3 无——本 wave 5 提交未推，归编排器波界（见 Residual） |

## Residual（结转编排器 / 非判定阻塞）

1. **milestone-2.3 注解 tag + 本 wave 5 提交（e3981a9→d61a8b2）推送**：口径与命令字面已 verbatim 在 17-03-SUMMARY §五；推完复核 §11-⑥ origin/main==最终 HEAD。owner = lead/root。
2. **audit → complete-milestone → cleanup 链 + ROADMAP 勾齐 / REQUIREMENTS Complete**（§11-⑤）：触发器在册，执行归 root/引擎 transition；届时由里程碑审计链把「verifier passed 32/32」firm up 进 PROJECT/MILESTONES。
3. **台账级 blemish（不改变判定）**：(a) 17-01-SUMMARY §三称候选 tgz「18.1MB 级」，实际 5,500,293 B（~5.25MB）——描述性失实、零判据依赖；(b) index.sha 96-104 行（17-03 波追加）用 `SHA256 (name) = hash` 非标准格式，`shasum -c` 不可解析——9 行哈希值全部人工复算 == 现场文件（值正确、格式非标准），前三波 95 行 shasum -c 全 OK；(c) 17-03-flip-gates.log 内 `dsm-diff-lines=4 FAIL` 为 gate 把 `---/+++` 元数据头计入的计数缺陷（偏差 #3 已登记），repo 实 diff 恰 1 删 1 增（本复核独立核）。建议编排器终收口时归一化 index.sha 格式。
4. **verifier 过程事故（如实披露）**：初次复跑 ④ row-probe 时误用 env 形态 `npm_config_prefix=`（npm 12 静默忽略——即 17-01 偏差 #2 所述陷阱），导致仓 node_modules 被写入 542 项；已按 mtime 手术清除并基线复证（plugin-boot 复归 2 skip、build-smoke 2/2/0/0、终态全量同值），改以 `--prefix` 旗标形态复跑 row-probe PASS。工作树全程零 tracked 漂移。
5. **证据面披露**：executor 落盘的 17-01-07-profile.log 仅载 plugin-add 两轮输出（六庭判据输出未 tee 入册）；六庭判据由本 verifier 以候选 tgz 现场完整重跑一次（R-17-07，17-verify-* 留档）。

*Phase 17 独立复核轮 · p17-verifier 结论 2026-12-27 · 由 lead 统一判定 phase 关闭与终推*
