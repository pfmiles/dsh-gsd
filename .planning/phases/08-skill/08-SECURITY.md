---
phase: "08-skill"
slug: "skill"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
block_on: high
created: "2026-11-30"
---

# Phase 08 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| tracked build.mjs 注入数组 → 3 份生成 SKILL.md → 真实会话 agent | 构建期注入的职业纪律散文;任何篡改/漂移直接改变会话行为 | 散文字节(可执行纪律语义) |
| README 双语 → 用户与 agent 对双层分工/兜底余量的理解 | 用户文档是安全余量认知的载体;数字表述漂移会误导「离兜底还有多少」的判断 | 文案(信任语义) |
| 一次性 mkdtemp home ↔ 真实 ~/.dsh | 证据环境隔离线:任何泄漏到真实 home 的操作都会让「旧源静默满足判据」的假绿通道成立 | DSH_HOME 环境隔离 |
| 探针 stdout ↔ SUMMARY 判定 | 证据行被逐字抄录的边界:判定词必须从原始行推导,exit code 不作判据 | 探针证据行 |
| npm/上游 tarball → build 管线 | 上游取件面(Phase 6 已交付双哈希守卫,本 phase 只维持) | 包快照 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-8-01 | Tampering | build.mjs CONTEXT_BUDGET_WAVE/HEALTH 注入散文 | high | mitigate | 注入面收敛在 tracked build.mjs 两个数组(git 边界 + review);⑱ 锚(五档表/用户主体/marker/D-07 报警行字面)漂移必红;build-smoke ⑤′ 恰 3 份各 1 份;build gates A/B/C 扫产物树 | closed |
| T-8-02 | Tampering | 注入散文漂向「硬拦」措辞 | medium | mitigate | ⑱ `advisory only` 锚 + README zh:69/en:176 双语「只告知不硬拦 / Advisory only」行——违反 out-of-scope 措辞必红 | closed |
| T-8-03 | Tampering(时间面) | README 42%/65536/~80% 例证数字过时 | medium | mitigate | ⑰ 双语锚锁「42%/65536/限定词」在场;D-10「宿主升级时与 check-pins 同步复核」纪律句写入 README 双语;017e357 补 42% 例证算术一致性白盒断言 | closed |
| T-8-04 | Spoofing / Repudiation | 证据造假(未装未跑却宣称 PASS) | high | mitigate | 一次性 mkdtemp home + home.path 记录 + 已装路径 `diff -q` byte 同 + probe.out 原始行逐字落册 + exit code 不作判据 + 清理门复验真实 ~/.dsh 零残留;verifier 已重放同链(verifier-* 证据文件在案) | closed |
| T-8-05 | Tampering | 上游 GSD 升级改名/删除三份目标 skill | medium | mitigate | D-07 锁现行为:`injectContextBudget` `console.error` 报警行(`build: context-budget target skill missing`)由 ⑱ 锚其字面 + build-smoke ⑤′ 红 ⇒ 发版前必被发现(有意的 fail-visible,不判构建失败) | closed |
| T-8-06 | Information Disclosure | 注入散文引用宿主内部字段/路径 | low | mitigate | 只引用公开工具名/字段名(level/usedPct/pressureTokens/contextWindow/remainingToCompactionPct/compactionRatio)与 07-CONTEXT D-13 公开公式;新增行沿用该白名单(grep 核查无内部路径/字段) | closed |
| T-8-SC | Tampering | npm/pip/cargo installs | high | accept | 本 phase 零包安装(Package Legitimacy Audit: N/A)——已核对 git 提交范围 `9284f16..HEAD` 零 package.json / lockfile 变更,三份 plan SUMMARY `tech-stack.added` 均为空;详见 Accepted Risks Log | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**register_authored_at_plan_time: true** — 三个 plan(08-01/02/03)均携带可解析 `<threat_model>` 块,T-8-01..T-8-06 + T-8-SC 共 7 个唯一威胁 ID。

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-8-01 | T-8-SC | 本 phase 零包安装(改动面 = build.mjs 静态文案 + tests 锚 + README 两行 + BUILD.md:16 计数);Package Legitimacy Audit 在三份 PLAN 中声明 N/A。已实测核对:提交范围 `9284f16..HEAD` 无 package.json / pnpm-lock / yarn.lock 任一变更;`dsh plugin add "file:$PWD"` 装的是本仓打包快照(tarball 完整性校验 sha512+sha1 通过,见 08-SUMMARY 现场证据) | gsd-security-auditor | 2026-11-30 |
| R-8-02 | T-8-01 残余 | `build.mjs` 注入散文无加密签名;其完整性依赖 git 边界、code review 与 ⑱/⑤′ 两类锚——与仓内全部源文件同级防线,不夸大、不加新假设 | gsd-security-auditor | 2026-11-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-30 | 7 | 7 | 0 | gsd-security-auditor (verify-work Phase 8) |

*开跑即复验(实测证据,当前 HEAD `ddf5d66`):`node build.mjs` exit 0 + `gates: all passed (A/B/C)` + `context-budget checkpoints in 3 skills`;`node --test tests/docs-consistency.test.mjs` 18 pass / 0 fail / 0 skip(⑰⑱ 全绿);`node --test tests/build-smoke.test.mjs` 2 pass / 0 fail / 0 skip(⑤′ 真实构建真跑)。*

---

## Auditor Verdict(Structured Return)

## SECURED

**Phase:** 08 — skill 接线与分层文档
**Threats Closed:** 7/7
**ASVS Level:** 1(block_on: high)

### Threat Verification

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-8-01 | Tampering | high | mitigate | build.mjs:100-147(注入数组 + marker 字面);tests/docs-consistency.test.mjs:556-589(⑱ 最小/完整断言集);tests/build-smoke.test.mjs:105-114(⑤′ 3×1);实测复跑三绿 |
| T-8-02 | Tampering | medium | mitigate | build.mjs:120(`advisory only` 规则行);README.md:69/:176(`只告知不硬拦 / Advisory only`);docs-consistency:563(锚断言) |
| T-8-03 | Tampering(时间面) | medium | mitigate | tests/docs-consistency.test.mjs:594-622(⑰ 双半锚 + 42% 算术相容断言,017e357);README.md:68/:175(复核纪律句逐字在场,`宿主升级后请复核 / re-check after every host upgrade`) |
| T-8-04 | Spoofing / Repudiation | high | mitigate | /tmp/ctx8-evidence/home.path→`/tmp/dsh-uat-ctx8-LmOaYw`(home-still-present=0);probe.out `CTX7 DONE`=1 / `CTX7 ERROR`=0 / TOOLTABLE 含 read_context_budget / TOOLSCHEMA 含 name·parameters·outputSchema·hasRender;verifier-* 重放证据在案;真实 ~/.dsh 零 *probe* 残留 |
| T-8-05 | Tampering | medium | mitigate | build.mjs:162(`console.error('build: context-budget target skill missing: …')` 字面);build.mjs:144-147(CONTEXT_BUDGET_SKILLS 三目标映射);⑤′ 实测 2/2 |
| T-8-06 | Information Disclosure | low | mitigate | build.mjs:110-147 注入散文仅引用公开字段名(level/usedPct/pressureTokens/contextWindow/remainingToCompactionPct/compactionRatio/headroomTokens 默认 65536),grep 全文件无宿主内部路径/私有字段 |
| T-8-SC | Tampering | high | accept | git 范围 `9284f16..HEAD`(8 提交)无 package.json / 任何 lockfile 变更;三份 SUMMARY `tech-stack.added: []`;Package Legitimacy Audit N/A 已在各 PLAN 声明 |

### Unregistered Flags

None——三份 plan SUMMARY 均无 `## Threat Flags` 新攻击面条目;08-SUMMARY「局限与推迟」中 3 条 flagged assumption(CTX-04/05/06 行为级)与 3 条 prohibition 均为显式 surfaced 并移交 Phase 9 VER-02(D-11 锁定)的延期验证面,非本 phase 新攻击面,静态面已由 ⑰⑱/⑤′ 关闭。

附注(非安全项):code review 2 条 Info——IN-02(⑱ 第三子项缺独立锚)已由 `017e357` 收口(锚循环现含「当前会话读数」);IN-01(README「会早于」与 build.mjs「可能早于」确定性措辞不一致)仍 open 于 08-REVIEW-DISPOSITION,方向偏保守(读者只会更谨慎),不构成安全威胁。

### Residual Risk(与 PLAN 一致,不夸大)

- build.mjs 注入散文无加密签名(与仓内全部源文件同级防线)——R-8-02。
- D-10 的 42% 例证语义时效无法机器判定,依赖 README 双语复核纪律句 + check-pins 同步复核(人工纪律;T-8-03 的静态面已机械锁定)。
- 行为级触发(真实会话波界调用、三级处置、/gsd-health 端到端报告)→ Phase 9 VER-02/03,已在 08-UAT 三条 Deferred Follow-Ups 登记。

**threats_open:** 0

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-30
