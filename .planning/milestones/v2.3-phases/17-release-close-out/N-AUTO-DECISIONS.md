# N-AUTO-DECISIONS — Phase 17 无人值守自动决策留痕（SOP §9「决策留痕」纪律）

**Round:** auto-monitor N=14，Phase 17 发布与收尾（planner 子代理，2026-12-27）
**纪律依据:** docs/GSD-AUTO-UPGRADE-GUIDE.md §9（可逆技术选型自动并留痕；每条=触发点/选择/理由）+ Phase 16 台账（.planning/phases/16-gsd-1-26-0/N-AUTO-DECISIONS.md D-01..D-11 全文承接；本文件续 17- 前缀）

| # | 触发点 | 选择 | 理由 |
|---|--------|------|------|
| D-12 | PUB-01/02/03 三需求就位、发布树 = git main@6a334d7 且 CI 已七格全绿（run 52070775746） | 计划切分 = 17-01（发布前门）/ 17-02（发布面）/ 17-03（状态翻转归档）三 plan、wave 1/2/3 依赖序 | 沿 v2.2 15-01/02/03 同构拆分；计划数/顺序是纯编排，成本=0 可改 |
| D-13 | 本 round 无 CI 修复片（15-01 有 gate C env 注入三文件片）：run-gates.sh `GATE_C_EXPECT_SKILLS` 恰 3 处、compat env 恒等表达式、build.mjs 全部零触碰需求 | 17-01 零 tests/workflow 改动面，files_modified 仅 BUILD.md + SUMMARY；绿灯硬闸完整移入 17-02 Task 1 | CI 修复唯一目的 = 让回归档格绿；CI 已绿 → 修复面构造性不存在；硬闸仍以 gh 现场读回为准（planning 基线只作线索） |
| D-14 | PROJECT.md「**资产源**：…（默认 1.25.0）npm tarball…」在 phase 16 后成为陈旧字面（build.mjs 默认已 1.26.0） | 归入 17-03 状态翻转面同文件单行修复：`默认 1.25.0` → `默认 1.26.0` | 纯机械事实修复、同文件（PROJECT 已在翻转面）、零测试面风险；与「当前版本行」翻转同族；不扩面新文件 |
| D-15 | 17-02 publish 的凭据通道：执行机 Automation token 在册（~/.npmrc `//registry.npmjs.org/:_authToken` + ~/.bashrc `NPMJS_TOKEN`；规划现场 `npm whoami` 已回 pf_miles1） | 17-02 autonomous:true 走 **Source-token 自动路径**：source ~/.bashrc → whoami 证明 → dry-run → publish；**E401/E403/身份异常 → NON-AUTO:HANDOFF 停驻分支**（17-PREPUBLISH-HANDOFF.md + `PUBLISH_STATE= HANDOFF` + 终报 EXECUTION STOPPED with PUBLISH-HANDOFF）为 plan 内合法终态，7-Zero 双写进 plan | §1 无头机认证 + §7.4 停驻纪律：token 旁路 2FA 是唯一自动通道；E401/E403 只停不重试（npm 收紧旁路面，自动重试密码 = 违纪）；无 token 形态天然退化为 HANDOFF 手交态 |
| D-16 | BUILD.md:16 回填口径：本轮 ② 全量早于发布门已三方实测定值（16-03/review-r0/verify 均为 102/93/0/9），skip 三档（宿主 2 / hook 2 / live 5）身份已逐条在册 | 17-01 Task 3 回填 = 「实测定值旋转」（非 15-01 的预测→实测→回填）：本地 `93 pass / 9 skip（2026-12-27 全量实测）`、CI `95 pass / 7 skip`（算术 P=93+2、K=9−2，plugin-boot ①③ 宿主翻 pass） | F-16-01 台账移交值 + 双份证据（16-03-npmtest.stdout / 16-review-r0-npmtest.stdout，verifier 第三份同值）；执行期 ② 复跑仍与基线比对，漂移即停，不回填凑数 |
| D-17 | row-probe ④ 判据宿主选择：本机全局宿主已漂到 `@deepseek-ai/dsh@0.3.0-rc.4`（matrix.dsh 轴仍 [0.2.2-rc.1..rc.5, 0.2.1-rc.5]，本轮零矩阵变化） | 隔离宿主树仍锚 `0.2.2-rc.5`（matrix 参考档，15-01 同形）；0.3.0-rc.4 仅在 gate-order.log 记环境注记，不进本轮探针判据面 | 矩阵只是实测备忘不是闸（playbook §2/§4）；新宿主 rc 的消化 = 另行触发（推导 pins.tested/matrix + CI 真装），非本轮改动面（REQUIREMENTS Out of Scope 同款） |
| D-18 | 15-03 有「仓库外 RELEASE-*.md 发布清单」产物，本机（/home/admin 工作区）无既有仓库外清单目录先例 | 不设仓库外清单件：发布口径由 17-02 notes-1.26.0-1.md（/tmp）与 GitHub Release 本体 + 17-03 SUMMARY 承载 | 清单文件是 v2.1/v2.2 机器现场的手账，非 SOP 强制产物；本机无对应路径 → 不引入新仓库外写入面，成本=0 可改（后轮可恢复） |
| D-19 | F-16-02（on-crash-chain 三处 `1.24.0` 陈旧注释/断言消息串）owner = 发布轮；机械面是否安全旋转的判定 | **不旋转、accepted-advisory 交接照录**：17-03 SUMMARY 记录（owner 更新为「下一轮触碰该文件的 rotation/发布轮」，旋转口径 = 彼时语境 + 动态 matrix.gsd[0] 前置复跑），零触碰 tests/on-crash-chain.test.mjs | 三处串是 1.24.0 时代观察的历史注释/断言消息：机械改注释无行为面，但改断言消息串有测试语义风险（若被 fixture/负向断言消费即红）；且违反「不得修改与本 phase 无关文件」纪律（16 round 同判据）；不是对着空气的 zombie 守卫（断言功能 = 动态 skip/ON_CRASH 消费面，版本无关） |
| D-20 | `### Fixed` 归因判定：本 round 直到 planning 波零红灯修复（CI 首推即绿、review R0→R1 clean 0/0/0、3 条 accepted-advisory） | 17-03 Task 1 默认不设 ### Fixed 空段（playbook §2「没有的类不设空段」）；若执行期现场证据出现红灯修复，按 §8.1 如实补 bullet + 归因（连带 diff 门按现场判定，不硬凑 0/2） | 先例纪律：Added/Changed/Fixed 是如实分类不是模板填充（15 轮同判：仅 Changed 不设空段） |

（D-21 起随执行现场滚动登记。）
