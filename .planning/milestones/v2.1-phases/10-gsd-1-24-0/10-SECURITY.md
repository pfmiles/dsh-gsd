---
phase: "10"
slug: "gsd-1-24-0"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
block_on: high
created: "2026-12-03"
---

# Phase 10 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> 4 份 PLAN 的 `<threat_model>` 合并注册（T-10-01..13 + T-10-SC，共 14 行）；L1 spot-check
> 全 CLOSED → §3 short-circuit（threats_open 0 + register_authored_at_plan_time + asvs 1）直入 Step 6。

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| registry / 本机默认镜像 → notices / 缓存 | 取件字节在本机落盘、git 无痕迹；只有 sha1+sha512 双比对能看出替换（canonical 只认 registry.npmjs.org 显式渠道） | tarball 字节 / dist.shasum + dist.integrity |
| `.build-cache`（gitignored）→ ①/② 档取件 | 缓存可被无痕迹替换；① 档由 checkTarballIntegrity fail-closed，归位后再复算一次 | tarball 字节 |
| `.gsd-build-tmp` 持久态 → fakehome 安装器 | 残留会让官方 installer 合并旧树（fetched 1.23.0 / staged 1.20.1 前例） | staged 产物树 / VERSION 文件 |
| 构建 stdout → 下游判定 | `gates: all passed (A/B/C)` 必须来自 build.mjs 内嵌 gates 的 stdout；单独跑 run-gates.sh 是空心绿 | 构建日志行 |
| pins.json → package.json → tests 锚 → CHANGELOG → CI 七格 | 版本串五重镜像；任一处翻转不同步即静默漂移（check-pins / docs-consistency ⑧ / compat-matrix.test ② 三侧夹逼） | 版本串 |
| 一次性 mktemp profile ↔ 真实 ~/.dsh | 实装/探针只在一性环境；真实 profile 被误写是严重事件（Key Decision 10） | 宿主状态 / 隔离宿主树 |
| 证据 tier ↔ 结论措辞 | 「实测 / 静态推断 / 未实测」档位必须与证据同层级，不得跨档 claim | 证据文档行 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation（现场证据引用） | Status |
|-----------|----------|-----------|----------|-------------|---------------------------|--------|
| T-10-01 | Tampering | 镜像/缓存投毒 tarball → 构建取件（canonical 取件与缓存落位） | high | mitigate | notices 1.24.0 canonical 行 byte-exact 恰 1、三旧行逐字节未动（L1 复核）；`.build-cache/opengsd-gsd-core-1.24.0.tgz` node:crypto 双哈希 == notices 两字段（本审计复算 sha1=`468084a0…`、sha512b64=`g3YWTXw…` 相等）；checkTarballIntegrity 双重比对 fail-closed exit 2（build.mjs:240/250/262/287）；canonical 渠道显式 `--registry=https://registry.npmjs.org`；持久测试 `tests/notices-consistency.test.mjs`（validate 追加，89-run pass） | closed |
| T-10-02 | Spoofing | `.gsd-build-tmp` 残留 → staged 旧树冒充新引擎（stale-staging） | high | mitigate | 构建前 `rm -rf .gsd-build-tmp` + build.mjs fakehome 重建 + post-staging gate（staged==GSD_VERSION）+ gate A 双锚；实测 `gsd-core/VERSION`==`1.24.0`、`runtime-identity --raw`==1.24.0；5 份留存 stdout（10-01-tier2 / 10-02-tier1 / 10-02-tier4 / 10-04-direct-build / 10-validate-build）各含 `gates: all passed (A/B/C)` | closed |
| T-10-03 | Repudiation | 空心绿（单独 run-gates.sh / 伪造 GSD_STAGING_ROOT）记作 gate 证据 | high | mitigate | 证据只认构建 stdout：上述 5 份 stdout gates 行各 ==1（L1 复核）；10-01/10-02 SUMMARY 反查同一 stdout 文件；gate A 双锚同 stdout | closed |
| T-10-04 | Tampering | ① 档 GSD_TARBALL 缓存被悄悄替换（git 无痕） | high | mitigate | ① 档过 checkTarballIntegrity exit 2；`10-02-tier1.stdout` 含 `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`（tier token 与 ② 档 `.build-cache` 不同字不可互替）；缓存归位复算 `cache-restored: true true` | closed |
| T-10-05 | Tampering | ④ 档在线 npm pack 镜像投毒 | high | mitigate | 判据是字节不是来源：④ 档 `.gsd-build-tmp` 残留 tgz node:crypto 事后双哈希 == notices 两字段（10-02 gate 1b `tier4-bytes: true true`）；`10-02-tier4.stdout` 含 `build: fetched via npm pack`（marker L1 复核 ==1） | closed |
| T-10-06 | Repudiation | BUILD.md:26 数字被猜测/臆写冒充实测 | medium | mitigate | LOCK-E 计数门 stdout N == BUILD.md N；L1：BUILD.md 成功形态 `…copied 76 trees, rewrote paths in 298 files, injected notes into 72 skills (72 total)` == 10-01 实测 298；76/72 不变式守恒；持久测试 `tests/build-docs-rotation.test.mjs`（5 用例） | closed |
| T-10-07 | Repudiation | 版本面部分翻转的静默漂移（只改 package.json 留 pins 旧值等） | high | mitigate | LOCK-B/C/D 同任务锁步 + `check-pins --offline` `pins: all consistent (line dsh022)`（10-03 gate 绿）；L1：pkg/pins 均 `1.24.0-1.dsh022` + axis `["1.24.0","1.23.0"]`；whitelist 面恰两文件（CHANGELOG 历史 + version.test :53 回归档）；持久测试 version/docs-consistency/compat-matrix（89-run pass） | closed |
| T-10-08 | Repudiation | 改测试期望追版本（自证绿） | high | mitigate | 锚翻转绑定真值翻转同一任务、新锚值逐字等于新真值（10-03 Task 1 同波落地）；compat-matrix.test ② 从 pins 派生期望——改任何一侧必红另一侧（夹逼）；10-03 子套件 46/46 `fail 0` | closed |
| T-10-09 | Tampering | CHANGELOG 历史条目被改写（信息完整性） | medium | mitigate | 新条目只插 `## [Unreleased]` 与旧条目之间；旧条目头 `## [1.23.0-1.dsh022] - 2026-12-01` 恰 1（L1 复核==1）；首 dated 条目 == `## [1.24.0-1.dsh022] - 2026-12-02`（docs-consistency ⑧ 锁 pkg.version） | closed |
| T-10-10 | Repudiation | CI 七格与本地实测脱节后的「假装 matrix 覆盖」 | medium | mitigate | L1：七格 6×`gsd: "1.24.0"` + 1×`"1.23.0"` + 0×`"1.20.1"`（dsh 六值/expect 未动）；compat-matrix.test ② pins 派生期望同波绿；e2e CI 自证另行（Phase 12 发布前门，10-04 SUMMARY 点名） | closed |
| T-10-11 | Repudiation | 差异表/SUMMARY 的证据档位虚报（静态推断冒充实测、skip 冒充 pass） | high | mitigate | tier 标注断言（10-DIFFS.md `tier` 6 处；ON_CRASH 行标「静态推断」+ 宿主级未实测声明）；skip 诊断逐字留存（89-run `skipped 9` 逐字在场）；探针 CTX7 行级门 DONE==1 / ERROR==0（10-04-probe.out L1 复核）；10-04 SUMMARY 如实出账 2 条 plan gate 缺陷与 diff 超集 2 文件；持久测试 on-crash-chain / upgrade-surface | closed |
| T-10-12 | Tampering | 探针/实装动作落到真实 profile 或污染 repo 状态 | high | mitigate | 一切实装/宿主隔离树进 `mktemp -d /tmp/dsh-uat-XXXX`；`npm install --prefix $RUNNER_TEMP` + `--ignore-scripts` + exact 版本 + 显式 canonical registry；L1：repo 根零 tgz / 零 node_modules；真实 `~/.dsh` 零触碰（10-04 footprint gate 绿 + SUMMARY 声明） | closed |
| T-10-13 | Tampering | 手改产物树凑 72/阈值不变式（伪造守恒） | medium | mitigate | 计数对 built 树 + raw diff 对双解包原树；L1：skills==`^name: gsd-`==72；`references/context-budget.md` cmp `BYTE-IDENTICAL`（raw123 vs raw124）；skills diff `Only in`==0 且变更恰 {gsd-capture, gsd-execute-phase, gsd-pause-work, gsd-resume-work}；持久测试 `tests/upgrade-surface.test.mjs` | closed |
| T-10-SC | Tampering | npm/pip/cargo installs（四计划共享注册行） | high | mitigate | 本 phase 仓库树零新依赖（L1：repo 根零 node_modules / 零 tgz 残留）；唯一 npm 动作 `npm pack`/`npm view` 只读、显式 canonical registry；探针安装全在一次性目录且 `--ignore-scripts` + exact 版本；vendored 引擎 legitimacy 走 10-RESEARCH §Package Legitimacy Audit + canonical 双哈希已执行（T-10-01） | closed |

*Status: open · closed — open threats at or above block_on (high) count toward threats_open（现 0）。*
*Severity: critical > high > medium > low —— Disposition: mitigate / accept / transfer。*

---

## Accepted Risks Log

No accepted risks.（14/14 全部 mitigate 且 mitigation 在场验证——零接受风险条目。）

---

## Residual Risk（残余记录，ASVS L1）

| Ref | 残余面 | 处置 |
|-----|--------|------|
| ON_CRASH 宿主级 live 注入（链 c） | `GSD_SECRET_READ_GUARD_ON_CRASH=deny` 的真实宿主 crash/deny 注入不构造（Key Decision 10 禁实机破坏） | 静态链 (a)(b) 已由持久测试 `tests/on-crash-chain.test.mjs` 承保；宿主级 (c) 段维持 Manual-Only，Phase 12 发布前门点名 |
| uat-harness ③–⑨ live 会话 | 需 DEEPSEEK_API_KEY / DSH_UAT_TGZ（每例 1 个 tarball 快照）——本机缺凭据/物证，env skip | skip ≠ pass，诊断行逐字在册（89-run `skipped 9`）；③–⑨ 归 Phase 12 live 环境门，非安全阻塞 |
| raw diff 超集 2 文件 | `gsd-cursor-subagent-start` / `gsd-statusline` 超出研究锁定 8 文件集合 | 已如实入 10-DIFFS.md（诚实性桩）；DSH 注册面零引用由 registry 面持久测试（upgrade-surface ①）承保——below-threshold 差异，不升威胁 |
| 89-registered 漂移与 CI 分布推算 | 77→89（validate 追加 12 条持久测试）；BUILD.md:16 CI 两分布为算术外推 | BUILD.md:16 已同步 89/89 口径并标注「推算」；docs/consistency 闭环，非安全面；CI 实跑归 Phase 12 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-03 | 14（T-10-01..13 + T-10-SC） | 14 | 0 | gsd-secure-phase（DSH orchestrator；L1 short-circuit，auditor 未派发） |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-03

---

*Phase: 10-gsd-1-24-0 — security contract drafted 2026-12-03（threats_open 0；register 由 4 份 PLAN 计划期撰写；ASVS L1 short-circuit 适用，L1 spot-check 全绿）。*
