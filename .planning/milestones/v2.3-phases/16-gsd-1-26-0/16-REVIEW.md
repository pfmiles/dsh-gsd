---
phase: 16
reviewed: 2026-12-27T14:35:00+08:00
depth: deep
files_reviewed: 12
files_reviewed_list:
  - THIRD-PARTY-NOTICES.md
  - build.mjs
  - build/assets/pins.json
  - package.json
  - tests/version.test.mjs
  - tests/docs-consistency.test.mjs
  - tests/notices-consistency.test.mjs
  - tests/build-docs-rotation.test.mjs
  - tests/run-gates.sh
  - BUILD.md
  - CHANGELOG.md
  - .github/workflows/compat-matrix.yml
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
  necessity: 0
rounds:
  - round: 0
    counts: { critical: 0, warning: 0, info: 3 }
  - round: 1
    counts: { critical: 0, warning: 0, info: 0 }
status: clean
---

# Phase 16: Code Review Report（dsh-gsd Code Review Loop，round N=14）

**Reviewed:** 2026-12-27T14:35:00+08:00　**Depth:** deep（每文件逐行 + 跨文件调用/依赖面：check-pins 消费面、compat-matrix.test 守卫面、bdr/notices/version/docs 守卫链、run-gates.sh 执行体、适配器注入面、README/dshmarket/on-crash 关联面）
**Scope:** e954b27..HEAD 的 tracked 源改动（`git diff --stat` 恰 12 文件，与任务书 files_modified 全集一致；`.planning/` 排除）。HEAD = `e648c68`，工作树干净。
**Rounds:** R0 只读对抗审查（3 info，0/0/3）→ R1 逐条处置（3/3 accepted-advisory，理由+owner+移交窗口入台账，零 open）→ R1 复发审查 0 新 finding → **status: clean**。

## Summary

本轮是 GSD 1.25.0-1 → 1.26.0-1 的全链锁步面。对抗审查结论：**改动面高度自律**——版本串六处真源单点对齐（pins.version == package.version == CHANGELOG 首条目 == bdr ② 模板 == notices ② 默认值 == compat 七格轴），冻结面零越界（LEGACY_RELEASES / check-pins 零 diff / NOTICES 旧 5 行与协议段 / run-gates.sh 执行体 / README 零版本串 / build.mjs :346/:363 历史叙事），守卫体系互为负向对照（notices ① 行级字节门 ↔ bdr ② N 联动 ↔ build-smoke ①′ 对账 ↔ compat ② 派生序对等值）。

独立验证（reviewer 自跑，非抄 SUMMARY）：
- 全量 `node --test --test-concurrency=1 tests/*.test.mjs` → **102 tests / 93 pass / 0 fail / 9 skipped，exit 0**（16-review-r0-npmtest.stdout；与 phase 16-03 现场值逐数一致；9 skip 全归因：plugin-boot ①③ host 包缺席 2 + uat-harness live 档 7）。
- `node build/lib/check-pins.mjs --offline` → exit 0 `pins: all consistent (line dsh022)`；`bash -n tests/run-gates.sh` 绿。
- NOTICES 1.26.0 行与 /tmp/gsdupg-evidence/16-02-registry.out 逐字节比对：sha1 `19f2244a…d74` 与 integrity `sha512-de8Ou9…Li7Yg==` 均全等；integrity base64 解码 = 128 hex（真 sha512）。
- `.build-cache/opengsd-gsd-core-1.26.0.tgz` 在场 → notices ③ 真跑（非 skip）；产物树 `gsd-core/VERSION` = 1.26.0，on-crash-chain ①② 真跑非 skip。
- 16-03-build.stdout 成功形态 `@1.26.0, copied 77 trees, rewrote paths in 315 files, injected notes into 73 skills (73 total)` —— BUILD.md :29 声明（315）与 bdr ② / build-smoke ①′ 三方对齐。
- 锚计数复核：BUILD.md `1.26.0` = 15 处（≥11 ✔）、`1.25.0` = 1 处（恰为回滚全字面 `dsh-gsd@1.25.0-1` ✔）、`1.25.0-1` = 1 处；compat 七格 = 6×1.26.0 + 1×1.25.0（compat-matrix.test ② 派生序对等值绿）；run-gates.sh `72` 零残留、`:-73` 恰 2。
- 关联面残余普查：`1.25.0` 全仓 tracked 出现位全部落在「冻结/历史/有意保留」集合（见 F-16-02/F-16-03 与台账）；README 零版本串；build/lib（check-pins 外）零版本字面。

## Info findings（R0）

### F-16-01（info）BUILD.md:16 活体计数行含上一轮历史子句，本轮实测数尚未回填（计划冻结面）
`:16` 行「预期 102」活体令牌与实测 102 一致（bdr ⑤ 锚在行）；但行内历史子句「本地 95 pass / 7 skip（2026-12-14 全量实测…）」「CI 含宿主包 95 pass / 7 skip」是 15-01 时代的日期标注记录，已被本周实测 **102/93/0/9** 取代（16-03-npmtest.stdout 与我方 16-review-r0 两次全量同值）。
- **处置**：accepted-advisory（不作强修）。16-PLAN-CHECK 已裁决「:16 活体计数零旋转、本地/CI 子句回填归 PUB-01（Phase 17 发布前门）」，REQUIREMENTS Traceability 明示 PUB-01/02/03 归 Phase 17；本 review 循环改该行 = 越 phase 边界抢 PUB-01 的回填口径。活体令牌与实际一致，「预期 102」无虚假声明；历史子句全部带日期标签，非当前断言。
- **owner / 移交窗口**：Phase 17 · PUB-01（npm publish 前门），回填实测终值 102/93/0/9（证据 16-03-npmtest.stdout 与 16-review-r0-npmtest.stdout 双份在案），并遵守「数字每轮必变 + BUILD.md:16 回填纪律」。

### F-16-02（info）on-crash-chain.test.mjs 三处 '1.24.0' 注释/文案陈旧（surface 外，机械面版本无关）
`:9`「① 断言的是 1.24.0 上游专属面」、`:26`「ON_CRASH 消费面是 1.24.0 专属属性」、`:46` 断言消息「1.24 secret-read-guard does not consume…」——回归档已旋转为 1.25.0（当前轴 1.26.0），这三串是 v2.1 时代的叙述残留。机制面无假绿风险：`TREE_ENGINE !== PINS.matrix.gsd[0]` 版本前置 + skip 文案动态取 `matrix.gsd[0]`，本轮产物树 1.26.0 真跑绿。
- **处置**：accepted-advisory（不作强修）。文件不在 phase 16 改动面（自 phase 10 起零 diff），修改它违反「不得修改与本 phase 无关文件」；三处均为注释/消息串，非逻辑。
- **owner / 移交窗口**：下一轮触碰 on-crash-chain 的 rotation/发布轮（Phase 17 收尾），顺手把三串改为版本无关措辞。

### F-16-03（info）dshmarket/README.md 引擎版本注记仍为 1.25.0（发布态事实，非陈旧）
`docs/dshmarket/README.md:24`「GSD 引擎 @opengsd/gsd-core 1.25.0」——该目录是**已发布**插件的市场卡；1.26.0-1 尚未发布（发布 = Phase 17），当前声明与 npm 线上真相一致，非错误。
- **处置**：accepted-advisory（不作强修）。发布动作完成前改它反而超前于线上事实；14 轮先例同样在发布轮校正 dshmarket 滞后事实。
- **owner / 移交窗口**：Phase 17 发布随轮（`npm publish` 成功后旋转为 1.26.0）。

## Round 1 复发审查（disposition 后）

三条 info 全部以显式理由 + owner + 移交窗口收进 16-REVIEW-DISPOSITION.md（零 open、零无声残留）；fixable 集 = ∅（F-16-01 属计划冻结 + PUB-01 归属面，F-16-02/F-16-03 属 surface 外/发布态事实面）。复发扫描（12 文件全量 + 依赖面）零新增 finding → **0 critical / 0 warning / 0 info，status: clean**。

## Residual risk（非 finding，记录在案）

- compat-matrix gate C env 表达式 `matrix.gsd == '1.25.0' && '73' || '73'` 当前两边恒等（下一轮 skills 计数变化时旋转为 `'<旧>' && '<旧数>' || '<新数>'` 即恢复非恒等形态）——恒等是 73→73 轮的正确形态，注释两处说明，非缺陷。
- bdr ① 的硬计数 `count(BUILD,'1.25.0')==1` 与 :16 历史子句在下一轮旋转时需同步编辑（既有旋转纪律，非本轮缺陷）。
