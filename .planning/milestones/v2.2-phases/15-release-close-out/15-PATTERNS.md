# Phase 15 — 文件模式地图（PATTERNS.md）

**Mapped:** 2026-12-14（编排者内联 pattern-mapper 角色，DSH 运行时注记；13/14 同口径）
**口径：** 每个本 phase 触碰/参照的 tracked 文件，各配最低一个行使过同型改动的先例文件（analog），执行者照 analog 形态改，不发明新架构面。

## A. 15-01 修复片触碰面

| 文件 | analog | 借用的模式 |
| --- | --- | --- |
| `tests/run-gates.sh` | 自身 `:1-27` 头契约注释风格（gate A 双锚 / B 三段式逐段注释）+ 13-02/13-03 的 gate C 计数旋转先例 | 单写模式：头注释是契约面，env 契约（GSD_VERSION/GSD_STAGING_ROOT 必填 exit 1 fail-closed）已有——新 env `GATE_C_EXPECT_SKILLS` 附同一注释区；总数断言 `TOTAL != 期望 → exit 2` 沿用现有 `grep -c`/`wc -l | tr -d ' '` 计数风格，零 `set -e` |
| `.github/workflows/compat-matrix.yml` | `:18-24` 矩阵轴语义注释块（D-07 先例）+ `:35-44` steps 级 if: 门形态 + `compat-matrix.test.mjs` ⑦（上一行四词 if: 门——**env 键必须排在 run 之后**） | 注释插在 `matrix:` 之上/任意 key 之后（playbook §5.7「workflow 注释只能插 matrix 之上」是旧判，本改动的 env 块在 run 行之后是 ⑦ 的要求面）；表达式 `${{ matrix.gsd == '1.24.0' && '72' || '73' }}` = GHA 标准求值 |
| `BUILD.md`（:87/:111） | 13-03 全链锁步轮转（BUILD.md 锚行同日同波转）+ `build-docs-rotation.test.mjs`（:29 逐字、⑤ :16 行锚——本修复片零触碰这两处） | 同步改注入口径句式（「env 未设默认 73 = 当前轴；回归档格注入 72」），历史叙事行不动 |
| BUILD.md:16 旋转（15-01 Task 3） | 13-03 FL-03 / 14-01 FL-03「预测→实测→回填」三步闭环 + 08/08.1/11 轮活体计数旋转先例（STATE.md 逐代记录） | 只旋本地子句数字+日期；CI 子句算术公式（本地实测 + host-gated 翻 pass 条数）；保持「预期 N 恰 1 + N/N 恰 1 同值 + 行首锚」三锁 |

## B. 15-01 证据面 analog（v2.1 12-01/12-02 同型）

| 15-01 表面 | analog（12-release-uat） | 借用/轮转 |
| --- | --- | --- |
| 门序 ① check-pins ② 全量 ③ build-smoke ④ row-probe ⑤ plugin-boot ⑥ pack-contents ⑦ profile 实装 ⑧ prepack | `12-01-PLAN` Task 1 各步 verify 门（串行、stdout 标记行、tape 证据册、mkdtemp 纪律）+ `12-02-PLAN` Task 1 ⑧ prepack 单次自证 + Task 2 ⑦ 六开庭证 | 全部同形，数字轮转：registered 实测、pass/skip 实测、`gate C` 73 树、installed `1.25.0-1`/73 skills/`1.25.0`/双锚/tool-surface 六键/hook envelopes——证据册路径换成 `/tmp/gsd15-evidence/`（CONTEXT:35 锁定） |
| 判据环境纪律 | `tests/uat-harness.test.mjs:56-78`（UAT_TMP + uatEnv 键删除）+ 12-02 Task 2 A/F（home-before.fp 盘参照） | mkdtemp `/tmp/dsh-uat-*` 判据 home + 真实 `~/.dsh` 指纹前/后盘比对（LD 10） |
| skip 身份逐条 | BUILD.md:16 skip 三项前置叙述 + uat-harness `t.skip` 具名理由 | 用 TAP `﹣ skip` 行逐条分类（DSH_UAT_LIVE 未设 / 宿主包缺席 / 具名其它），不冒充绿（12-CONTEXT:27 同纪律） |
| 命名机器校验 | `14-01` resolveLine 十二态 + `version.test` ⑥ | parseVersion 双形态 node -e 探针（发布门**不**接线 validateVersion——F-6/RESOLVED 6） |

## C. 15-02 发布面 analog

| 表面 | analog | 借用 |
| --- | --- | --- |
| CI_GREEN_SHA 硬闸 | v2.1 清单 ②（「待矩阵实跑回填」+ headSha 三处同一值）+ `12-RESEARCH:88-91` gh 只读面 | `gh run list --workflow compat-matrix` + `gh run view --json` 逐 cell 核；绿 sha == 已推 HEAD 才进 publish |
| 纯性守卫 | v2.1 清单 ③ 三守卫 verbatim（`/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md:39-50`） | 豁免面恒 `^(BUILD\.md|\.planning/)`；先守卫后 publish（命令序即机制） |
| npm publish 断点 | v2.1 清单 ③-④ + 12-03 Task 2 计划、「planner-discipline-allow: npm publish」注释形态 | `npm publish --dry-run` 先行（prepack 生命周期跑 build+全量 = 证据面齐备）→ 停点（OTP 用户终端）|
| 三腿内容对照 | v2.1 清单 ⑤ 三腿 verbatim（腿1 sha1==dist.shasum / 腿2 sentinel 归一化 diff 0 对 CI_GREEN_SHA worktree 重打包 / 腿3 entries+top-level == 15-01 candidate-stats） | 归一化正则 `GSD_[A-Z_]*_END_[0-9a-f]{32}`；数字用 15-01 实测候选值（不做 990/15 死锚） |
| GitHub Release | v2.1 清单 ⑦ + playbook §2（标题纯版本号、双语中文在前、Added/Changed/Fixed 不设空段、--target 全 40 位） | `gh release create 1.25.0-1 --target <CI_GREEN_SHA>`，零手工 tag；回读四字段 |
| 零 deprecate / 零 dshmarket PR | v2.1 清单 ⑥ SKIPPED 裁定 + ⑧ 长期策略 | 只记录不执行（版本无关裁定） |

## D. 15-03 状态翻转面 analog

| 文件 | analog | 借用 |
| --- | --- | --- |
| `CHANGELOG.md` dated 头日期核对/旋 | 09-01「发布日=执行日」折叠先例 + `docs-consistency` ⑧（日期 regex + pkg.version 等值） | 同天不改；不同天单行旋转（0.0.0-stage 警示行不动） |
| `.planning/PROJECT.md` 状态句翻已发布 | `12-03-PLAN` Task 1（CONTEXT 逐行裁定 + 行级 grep 守锚 + 已发布零冒充禁律） | :19/:26/:62/:80/footer 五行形态（内容锚解析不依赖行号） |
| `.planning/MILESTONES.md` v2.2 段 | 12-03 Task 1 E 段（v2.1/2.0 段倒序惯例 + Shipped 标题 + Closeout 留占位）+ v2.1 段现态（`:3-11`） | 顶部新段「(Shipped: <发布日>)」+ Status 已发布 + Closeout 指向里程碑归档 |
| `docs/GSD-UPGRADE-PLAYBOOK.md` | 14-03 FL-05「零触碰双证」 | 15-03 只核对（git diff 空 + §2 新文法 token） |
| milestone-2.2 tag | v2.1 清单 ⑩ verbatim（annotated + HTTPS push refs/tags） | LD 0：tag/push 归编排器波界收口（计划承载命令字面与口径） |
| 发布清单模板填充 | v2.1 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md`（仓库外，playbook §3-E） | 复制改版出 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md`，仓内 docs/ 零新文件 |

## E. 明确不采用/禁碰面

- 12-03 的「就绪待发布」四件套 + 十步清单 TEXT 形态**不再沿用**——v2.2 发布面由 15-02 执行轮自跑（OTP 断点除外），checklist 只作执行后手账（仓库外）。
- README.md 零触碰（15-03 无 README 面；docs-consistency 锚网承保）。
- ROADMAP/STATE/REQUIREMENTS/config.json/`milestones/`/phases{13,14} 零触碰（lead 禁改 + deja 规则）；ROADMAP 勾齐归引擎 transition。
