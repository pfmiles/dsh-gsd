---
phase: 14-bfsb
review_path: .planning/phases/14-bfsb/14-REVIEW.md
rounds: 2
findings_total: 5
fixed: 2
accepted_advisory: 3
status: clean
---

# Phase 14: Code Review Disposition(逐条落账,无无声残留)

口径:Round 1 全部 findings 5 条(2 W / 3 I);Round 2 re-review 无新 finding。**每一条都在下列账目内有終态**——两条 fixed(独立提交)、三条 accepted-advisory(判据 + 归属说明),无 silent 残留。

## Fixed(2)

### WR-01:version.test ⑥ 宣称「五态 fail-closed 全枚举」,退化输入分支(空串/纯空白/非 string 类型/pins 缺失)零断言

- **File:** `tests/version.test.mjs:95`(⑥ test 块)
- **Issue:** resolveLine 的 fail-closed 分支面共 4 类退化输入(空串/纯空白/非 string/整体缺失),实现有 cur.trim()/typeof 双守卫但 ⑥ 五态矩阵仅覆盖 currentLine 缺失与悬空,与「全枚举」宣称不符;该面是 VER-02 fail-closed 的最后防线,守卫分支无断言 = 未来改实现时静默回缩无门可抓。
- **运行时勘定(修复前)**:探针逐类复跑——'' → null、'   ' → null、22 → null、{} → null、pins undefined/null → null、dangling → '999'、legacy 零 pins 依赖 → '022'——**行为本身全 fail-closed,缺口仅在断言覆盖**。
- **Fix 落地:** ⑥ 扩展为 12 态矩阵(原有五态 ①-⑤ + 退化输入 ⑥-⑫),标题与文件头「五态」措辞同步改为「五态契约 + 退化输入全枚举」。**未新增 test() 注册**(计数守恒:version.test 6 注册,全量仍 102,无需 BUILD.md:16 旋转——全量实测背书)。
- **Status:** fixed(commit `a52d636`)
- **Verify:** `node --test tests/version.test.mjs` 6/6 pass;全量 102/95/0/7、exit 0。

### WR-02:build-docs-rotation ⑤ 契约描述仍写「预期 89」死令牌,与守卫实值 102 脱钩

- **File:** `tests/build-docs-rotation.test.mjs:12`(文件头 ⑤ 契约描述行)
- **Issue:** 断言本体已随 :16 旋转为 '预期 102'(:97),但文件头对 ⑤ 的契约描述仍书「'预期 89' 活体令牌」——playbook §5.13 点名的「活体计数旧令牌失语义/死锚」同类残留;下一次计数旋转者按描述文本搜索会拿到死锚。
- **Fix 落地:** '预期 89' → '预期 102'(单行令牌旋转;:92-97 的 IN-01 历史叙事与断言消息父注保留不动——历史叙述非活体令牌)。
- **Status:** fixed(commit `4ac95a2`)
- **Verify:** build-docs-rotation 5/5 pass;全量 102/95/0/7、exit 0。

## Accepted-Advisory(3)

### IN-01:validateVersion 新形态对 '1.24.0-x' 判 true(matrix.gsd[1] 回归档值),与 BUILD §⑨「回归档非支持声明」存在语义张力

- **File:** `build/lib/check-pins.mjs:52`
- **判据(接受)**:语义逐字节继承 Phase 13(13 的测试同样断言 `1.24.0-1.dsh022 → true` 并注明「回归档应为 true」);当前 validateVersion 无任何生产调用方(main() 门链走 parseVersion + version 等值 + resolveLine,三级已 fail-closed);分轴口径 = 「gsd-ver sits on the matrix axis」,轴含回归档是既定矩阵语义,不是 14 波引入的漂移。
- **归属:** Phase 15 若把本导出接线为发布/安装门时须先重审此语义(新方案 '1.24.0-1' 会放行)并补一条负向测试;当前不接受修复(改语义需推翻 Phase 13 已裁定口径,超出本 loop 权限面)。

### IN-02:playbook §2「改动清单:pins.json currentLine 单点」是压缩表述,真实换行还需 lines.<key> 与 package.json 对齐

- **File:** `docs/GSD-UPGRADE-PLAYBOOK.md:36`
- **判据(接受)**:该句为 14-03-PLAN Task 1 A 计划**逐字锁定文本**,执行者零偏差;「字面源 = package.json + pins.json,机器只验证不生成」与 check-pins (g)-(k) 复跑两句已把缺项(新行条目、package.json 三钉/peer 对齐)交给 exit 2 响亮兜底——playbook 自有哲学(§6.1「exit 2 是机制不是故障」)。改述 = 偏离计划文本,不做。
- **归属:** Phase 15/下一追平轮首次实际换行时,把实测行条目补进 §2 括号清单(单点 → 单点 + 新行条目 + package.json 执行真值对齐);lead 备忘。

### IN-03:.planning/phases/15-release-close-out/15-CONTEXT.md:23 引用已删除导出 `parseDeclaredVersion`

- **File:** `.planning/phases/15-release-close-out/15-CONTEXT.md:23`(非 14 波改动文件,本 loop 修复纪律禁动计划文件)
- **判据(接受)**:14-01 已整符号删除 parseDeclaredVersion(三文件零残留),Phase 15 的承接文本「命名机器校验 1.25.0-1 合法(parseDeclaredVersion 新形态)」指向死符号——属于 Phase 13→14 的合法交接断层,但**下一个执行者必须知道走了 parseVersion**,否则会卡在第一步。
- **归属:** 已升级至 lead 汇报「Phase 15 承接注意点」首条;建议 Phase 15 规划时把该句子的符号名改为 parseVersion(不属本 loop 可动文件)。

## 循环与证据收口

- **Round 1** findings:2 W(WR-01/02)+ 3 I(IN-01/02/03)。
- **修复提交:** `a52d636`(WR-01)、`4ac95a2`(WR-02)——各 finding 独立原子提交,`gsd_run query commit` 通道,无 `git add -A`,未触碰 STATE/ROADMAP/REQUIREMENTS/MILESTONES/config.json/.deja/13-*。
- **Round 2 re-review:** 两 WR 复核 fixed;敏感面十项全程复推无新发现;全量 `node --test --test-concurrency=1 tests/*.test.mjs` = 102 tests / 95 pass / 0 fail / 7 skipped（exit 0,`✔ 真实构建` 在场）;`node build/lib/check-pins.mjs --offline` exit 0。
- **Digest 刷新:** 修复触及 covered_files 两张面(tests/version.test.mjs、tests/build-docs-rotation.test.mjs)→ `gsd_run verification fingerprint .planning/phases/14-bfsb <17 文件>` 重算,`covered_digest` 回填 frontmatter(`v4:sha256:36ed83a8…`),`query verification.status --pick status` = **passed**。
- **执行形态:** 无 agents 目录 + subagent 深度 0——reviewer/fixer 内联,审查只读先行、修复逐 finding 原子提交。

---

_Reviewed: 2026-12-14T09:44:41Z_
_Reviewer: phase14-reviewer(lead 委派,reviewer/fixer 内联执行)_
_Rounds: 2(修复循环于 Round 2 收敛,status clean)_
