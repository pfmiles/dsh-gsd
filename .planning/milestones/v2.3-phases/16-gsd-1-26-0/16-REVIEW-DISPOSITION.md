# Phase 16 — Review Disposition 台账（round N=14 review loop）

收敛判据台账：所有历史 finding 全终态（fixed 或 accepted-advisory 附理由），**零 open、零无声残留**。

| 轮 | Finding ID | 级别 | 状态 | 修复/处置 | Owner / 移交窗口 | 理由一句话 |
| -- | -- | -- | -- | -- | -- | -- |
| R0 | F-16-01 | info | **accepted-advisory** | 不强修（计划冻结面） | Phase 17 · PUB-01（npm publish 前门） | BUILD.md:16 历史子句（95/7 等）全带 2026-12-14 日期标签、活体令牌「预期 102」与实测一致；回填已由 PLAN-CHECK 裁决归 PUB-01，本循环改行越 phase 边界 |
| R0 | F-16-02 | info | **accepted-advisory** | 不强修（surface 外） | 下一轮触碰 on-crash-chain 的 rotation/发布轮 | on-crash-chain 三处 '1.24.0' 字符串为注释/断言消息，机制面版本无关（dynamic matrix.gsd[0] 前置 + 动态 skip 文案），本 phase 零 diff，改它违反「不得修改与本 phase 无关文件」 |
| R0 | F-16-03 | info | **accepted-advisory** | 不强修（发布态事实） | Phase 17 · npm publish 成功后 | dshmarket README 的 1.25.0 注记与 npm 线上已发布真相一致，1.26.0-1 未发布前改它反而超前于线上事实（14 轮同型先例） |

## 终态核对

- open: **0**　fixed: 0（fixable 集 = ∅）　accepted-advisory: **3**（全部附理由 + owner + 移交窗口）
- 每 finding 的「受影响测试 / 验证」分支：本轮零源文件改动（三条全部 advisory 处置），验证 = 复查轮全量套件（见 16-REVIEW-FIX.md）。
- 冻结面移交清单（随台账一并移交）：
  1. BUILD.md:16 本地/CI 子句回填 → Phase 17 · PUB-01，实测终值 102/93/0/9（证据双份：16-03-npmtest.stdout、16-review-r0-npmtest.stdout）。
  2. compat-matrix.yml 七格与 gate C 恒等表达式 ∝ compat-matrix.test ②⑦⑧ 守卫锁定（冻结面，未动）；下一轮 skills 计数变化时按「先 run-gates.sh 默认值 → pins ↔ compat → env 表达式」序旋转。
  3. NOTICES 1.26.0 行 / 旧 5 行 / 协议段、LEGACY_RELEASES、README 双语固定行：本轮零触碰，逐字节复核见 16-REVIEW.md Summary。
