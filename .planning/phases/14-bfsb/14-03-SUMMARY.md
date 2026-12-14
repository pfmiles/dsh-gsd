# Phase 14 Plan 03: VER-04 playbook 实现后收口 Summary

**升级指南切到新方案：§2 版本串条目改 `<gsd-ver>-<rev>` + currentLine 翻转手续（替代换行旋转清单）、§3-C.4/§5.15/§6 新口径、两处「现 72」→73、附录补 Phase 13/14 第三段——铁律与数字门条款逐字留存。**

## 现场记录

HEAD sha:
415336cf4dc6cfbe02edda4cb72c4c85afa5c0d5

- §2 整条改写: 新文法 + rev 语义 + 「不含线标签」+ currentLine 翻转手续；旧「线号定宽/手写标签/旋转清单/021 先例/换行改字面」句全清零。
- §3-C.4 白名单句 → LEGACY_RELEASES 常量放行口径（恰等于 CHANGELOG 旧形态历史头，version.test 机器跨检）。
- §3-C.5（现“72”）与 §7 保障行（现 72）双双 72→73，行内其余文字不动。
- §5.15 教训 → 新文法（rev 纯数字 ≥1 无前导零）+ parseVersion/resolveLine 单实现点；§6.3 自查 → LEGACY_RELEASES 口径。
- 附录第三段（Phase 13/14）追加：13 偏差节素材（13-03-SUMMARY 六条裁决/Plan A 门面/gate C 73）→ 14 两波实况；零「已发布 1.25.0-1」（发布归 Phase 15）。前两段 Phase 06/10 速览逐字留存（diff 六 hunk 恰落在 8 个点名行）。
- 铁律 8 条 + 发布裁定 4 词 + 数字门 4 键 = 14 关键字逐条 ≥1（机制文本留存门绿）。
- 终态 npm test: exit 0、102 tests / 95 pass / 0 fail / 7 skipped、实测==BUILD.md:16 声明。

## 计划内门裁决

- 计划 §2 新条目文本自身含 `<gsd-ver>-<rev>.dsh<line>` 字面，与门 1「pb-old-scheme==0」机械互斥 → 按意图最小重写为「带 `.dsh<line>` 后缀的历史形态」（不含完整旧方案串字面），语义不变，其余计划字面逐字保留——未改计划文件、未凑绿。

## Self-Check: PASSED
