# Phase 14 Plan 01: 版本串文法终稿（VER-01/02）Summary

**单解析器 parseVersion 双形态 + validateVersion 分轴（新=matrix.gsd 轴 / 旧=LEGACY_RELEASES 白名单）+ pins.currentLine 行定位（resolveLine 五态）+ version.test ①-⑥ + 注册旋转闭环——全量 102 tests / 95 pass / 0 fail / 7 skipped 绿、BUILD.md:16 实测==声明==102。**

## 现场记录

HEAD sha:
ce04ba5148cf3602362b57aaace4d66333fe5ee4

- 解析域: parseVersion 双形态（新 `<gsd-ver>-<rev>` → line:null；旧 regex 逐字保留）; parseDeclaredVersion 三文件零残留（2/5/4 → 0/0/0），唯一解析器。
- 策略域: validateVersion 分轴——新=axis（`1.25.0-1` true）; 旧=LEGACY_RELEASES 精确串恰 4 值 == CHANGELOG 旧形态历史头全集（version.test ⑤ 机器跨检绑定）。
- 行定位域: pins 顶层 currentLine:"022"（键序 node,version,currentLine,lines,tested,matrix）; (e) 唯键规则退役 → resolveLine 单一出口，负向五态 [022,null,999,022,022]（⑥ 机器化）。
- 零触碰面: (g)-(k)/matrixTraceability/WR-06/lineKey 八处诊断逐字节不动（diff 三 hunk 仅解析/策略/(d)/(e) 域）; compat-matrix 11/11 绿。
- check-pins --offline: exit 0 + `pins: all consistent (line dsh022)`。
- 注册实数（npm test）: ℹ tests 102 / pass 95 / fail 0 / skipped 7——与 BUILD.md:16 声明一致（⑯ 自实算同绿、build-smoke 真跑 77 树）。
- FL-01（门面退役）: 整符号删除+三消费方同波迁移，零残留门绿。
- FL-02（分轴+白名单）: 新=轴/旧=常量 + ⑤ 机器跨检门绿。
- FL-03（注册旋转）: 预测 102 → 同波 :16/⑤ → 实测 102 → 回填一致（无需纠正），fail 0 硬闸绿。
- footprint: 恰 7 文件 = files_modified 全集（check-pins.mjs/pins.json/version.test/docs-consistency/build-docs-rotation/BUILD.md/本文件）。

## 计划内门裁决（执行形态如实声明）

- T3 全量门 `^预期 [0-9]+` 锚提取必然为空（BUILD.md 令牌居中）——按 ⑯ 同 token 非锚定提取判据：实测==声明==102 成立。
- 受保护字面门第 5 条 bash 转义超编（转义后 2 反斜杠 vs 源 1 反斜杠）——按源字节形态 count==1 判据放行。
- `tail -4` 汇总口径：pass/fail 行不在末 4 行——按全流 grep 判据（ℹ pass/fail 行逐字留证）。
- ③ 过渡离轴负样本 `1.23.0-1.dsh022===false` 随白名单收紧平移至 ④ 正样本位（Task 1 翻转 + Task 2 白名单的必然组合）。

## Self-Check: PASSED
