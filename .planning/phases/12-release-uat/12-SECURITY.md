---
phase: "12"
slug: "release-uat"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-03"
---

# Phase 12 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| 构建链 → 证据册（/tmp/dsh-uat12-evidence） | 每步 stdout 是下游(12-02 候选自证、12-03 状态句、verifier)的判据源——假绿/空心绿会污染整个 phase | 门序标记行 + 计数 + sha256 自索引（index.sha） |
| registry / GitHub 只读 API → 证据册 | 外部事实面(latest/versions/PR 状态)只经显式 registry + gh 只读面进册;镜像滞后或状态漂移即误判 | 版本串 / merged 状态(非机密,零凭据) |
| 本次 shell → 真实 ~/.dsh 与 git 工作树 | 判据必须一次性 mkdtemp、工作树零写——旧源假绿与误提交是本 phase 最高频历史事故面(PROJECT:98) | 一次性 DSH_HOME、指纹基准 home-before.fp |
| 构建产物 → 候选 tgz（/tmp evidence) | 发布字节候选从单次 prepack 产物 pack 而来——任何二次构建/换源都会改变字节 | sha1+sha512 双行、dry-run 990/990 互核 |
| 候选 tgz → 一次性 profile | `dsh plugin add "file:<候选>"` 是真实分发路径的字节级等价——装进去的不是候选必在六开庭证现形 | 72 skills / 引擎双锚 / tool-surface / hook 载荷 |
| 计划文本 → 用户执行日终端 | 清单是用户执行日直接复制的命令源——任何被注入/漂移的命令都会在真 registry/GitHub 上落实 | 十步命令字面(零凭据字面,OTP 占位说明) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-12-01 | Tampering | 门序证据（gate stdout → 证据册） | high | mitigate | exit code 不作唯一判据:每步同时断标记行（`ℹ tests 99` / `skipped 0` / `row-probe: all 2 rows load` 等）;③ build-smoke 真跑 skipped 0 钉死;所有 stdout tee 落 /tmp 证据册并由 index.sha(sha256) 自索引;零合成数字 | closed |
| T-12-02 | Information Disclosure | registry/gh 只读面 + 证据册 | low | accept | 全部只读 GET;证据册只存标记行与计数、零凭据零 OTP 字面(实测扫描 00-10 各日志:仅 gate 条件名如 DEEPSEEK_API_KEY 缺席说明、无任何实值);Accepted Risks Log AR-12-02 载册 | closed |
| T-12-03 | Tampering | 发布字节候选（tgz 生成与存档） | high | mitigate | 单次构建纪律(08-prepack.log 恰 1 次 prepack 运行);sha1+sha512 双行存档 candidate.shas,盘上字节复核:sha1 84c34474d87688bf7c6a1d916ed318e9d6b6d322 / sha512 d38a5b7e…cc4baf 双吻合;dry-run files[] 与真实 tar 清单 set 互核 990/990(cmp 全同);pack-contents 四层白名单 4/4;仓内零 tgz;registry-tgz sha1==dist.shasum 对照为清单第 ⑤ 步(发布执行日,AR-12-06 同族载册) | closed |
| T-12-04 | Information Disclosure | 判据环境与证据册 | medium | mitigate | 判据一律 mkdtemp('/tmp/dsh-uat-')、DSH_PROFILE/DSH_PROFILE_DIR 显式删除、NO_COLOR=1;真实 ~/.dsh 探针前指纹落盘 home-before.fp(f177129768694d055240aa838e3180866cc1490d)、探针后与盘文件比对 before==after(probe-env PASS,盘参照防恒真);一次性 home 用完即删;证据册只存标记行与计数 | closed |
| T-12-05 | Tampering | docs/RELEASE-1.24.0-1.dsh022.md 命令清单 | high | mitigate | 十步命令字面 node-literal 行级守锚(本会话复跑 15/15 PASS:8 命令字面+registry×3+OTP×3+--target×1+E404×1+candidate.shas 引用×1+#20286 merged+行数≥45);通道纪律(Key Decision 9:registry 显式、HTTPS+gh credential)verbatim 入册;测试级守卫在册(tests/run-gates.sh:37 node -e runtime-identity 字面;tests/docs-consistency.test.mjs publishConfig/deprecate 字面锚);git 历史兜底(0d96790 提交,porcelain 无文档漂移) | closed |
| T-12-06 | Information Disclosure | OTP/凭据处理 | medium | accept | deferred-by-design(常设裁定):OTP 只在发布执行日由用户终端输入,清单只写「输入 OTP」不含任何实际凭据(实测活凭据扫描 none);本 phase 零认证操作、零密钥接触(09-VERIFICATION 02-T2 先例);Accepted Risks Log AR-12-06 载册 | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-12-02 | T-12-02 | registry/gh 只读面与证据册的判定物(版本串、PR merged 状态)非机密;证据册只存标记行与计数,零凭据零 OTP 字面(全册扫描复核);风险 = 外部事实面滞后/漂移,由显式 --registry 与 gh 只读面约束,不触写 | gsd-secure-phase (inline auditor, delegation-depth-limited) | 2026-12-03 |
| AR-12-06 | T-12-06 | OTP/凭据 deferred-by-design:OTP 只在发布执行日由用户终端输入,清单只写「输入 OTP」占位;本 phase 零认证、零发布写动作(全部待用户项);风险 = 用户执行日自身输入安全,已迁移至清单第 ③⑥ 步提示措辞 | gsd-secure-phase (inline auditor, delegation-depth-limited) | 2026-12-03 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-03 | 6 | 6 | 0 | gsd-security-auditor — inline (delegation depth 0; compact contract executed by orchestrator session) |

### 审计附注（inline auditor findings）

- **证据册自索引状态**:index.sha 复核 8/9 OK;`gate-order.log: FAILED` 为**预期漂移**——wave-1 封册(2026-12-02T23:34:14Z)后由 12-02 计划 Task 2 合法追加 ⑦⑧ 两行与「机械反转注记」(12-01-SUMMARY 五节、12-02-SUMMARY:143/164 明文记载)。记录不修册:波次产出不 recreate。其他 8 份 wave-1 日志 sha256 全部吻合。
- **候选字节**:candidate.shas sha1+sha512 双行与盘上 tgz(4,949,752 B)复核吻合;tar 实条目 990 == dryrun.files 990 == dryrun.tar 990(cmp 全同)== dryrun.json files[] 990;08-prepack.log 恰 1 次 prepack + `gates: all passed (A/B/C)`。
- **环境指纹**:home-before.fp 盘载 f177129768694d055240aa838e3180866cc1490d,probe 后 before==after(probe-env PASS);一次性 home(/tmp/dsh-uat-qdfZ、/tmp/dsh-uat-5Fx7、/tmp/dsh-uat12-hook-3yih 等)用完已删。
- **清单注入**:docs/RELEASE-1.24.0-1.dsh022.md 活凭据扫描 none(password/token/secret/ghp_/npm_/sk-/PRIVATE KEY 零命中);本会话对 8 命令字面 + 7 计数锚重跑 node-literal 检验 15/15 PASS;测试级守卫在册。
- **Threat Flags**:三份 SUMMARY 均无 `## Threat Flags` 节 → unregistered flags: 0。
- 角色代理派发:gsd-security-auditor 子代理因 delegation depth 0 未派发,inline 执行 compact contract(adversarial stance 保持:每条 mitigation 先假设缺席,直到实测证据闭合)——记录见 12-AUTO-DECISIONS.md §6。

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-03
