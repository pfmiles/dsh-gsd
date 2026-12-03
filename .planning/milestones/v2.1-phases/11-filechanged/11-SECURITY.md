---
phase: "11"
slug: "filechanged"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
block_on: high
created: "2026-12-03"
---

# Phase 11 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> 3 份 PLAN 的 `<threat_model>` 合并注册（T-11-01..05，共 5 行；3/3 PLAN 均含可解析
> threat_model → `register_authored_at_plan_time: true`）。ASVS L1 + 用户点检令 → 审计按
> gsd-security-auditor 紧凑契约**内联执行**（本会话委派深度 0，不可 spawn 子代理——已记
> 11-AUTO-DECISIONS.md 追加节）：FORCE 立场逐条 grep-level 取证 + 8 用例实跑机证，5/5
> CLOSED、threats_open: 0。spot-check：构建产物 `hooks/dsh-config-reload.cjs` 与 canonical
> 资产逐字节相同（sha1 `b5b658fb…`）；注册表 PostToolUse `write|edit` 第二命令 timeout 5 在场。

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| 进程 stdin（桥 spawn 的 PostToolUse payload）→ 适配器 | 载荷含经模型产生的 `tool_input.file_path` 与 `cwd`——路径判据与文件读取都以它为入参 | 单行 JSON 载荷 / 路径字符串 |
| `config.json` 磁盘内容 → 模型上下文（additionalContext） | 用户项目配置被摘录回显进模型上下文——摘要范围即隐私边界 | 五行固定摘要（runtime/mode/hooks/workflow/models） |
| canonical 资产 → 构建产物 | `build/assets/*` 是唯一存活席位，任何直改 `hooks/` 的字节都会被下轮构建抹掉/漂移 | 适配器字节 / 注册表字节 |
| 构建 stdout → 下游判定 | `gates: all passed (A/B/C)` 与 `copied 76 trees` 只认 build.mjs stdout（空心绿规则） | 构建日志行 |
| 测试进程 → 适配器进程 | spawnSpy/spawn 把合成 payload 喂给构建产物——测试是合同守卫，被测面与产线同形 | stdin 合成载荷 |
| 适配器错误路径 → 会话可用性 | 任何 exit 2 / 挂死都直接变成用户会话的 post-tool block——fail-open 是可观测的安全承诺 | 退出码 / stdout 字节 |
| 测试结论 → 文档计数 | BUILD.md 的活体计数被 ⑯ 反向钉死；测试写「pass」而实际 skip 会让计数叙事假绿 | evidence stdout → BUILD.md:16 |
| 文档 → 运营者认知 | README/MIGRATION 是用户判断「改 config.json 会不会生效」的唯一依据；口径漂移 = 误导性信任 | 覆盖面口径句 |
| 锚点测试 → 文档 | docs-consistency 是口径的唯一机器守卫；半本扫描/软锚即防漂移失灵 | 正/负锚断言 |
| 市场条目 → 卖点承诺 | dshmarket 描述必须不超卖能力（本 phase 不新增能力声明） | skills/计数句 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation（现场证据引用） | Status |
|-----------|----------|-----------|----------|-------------|---------------------------|--------|
| T-11-01 | Information Disclosure | `build/assets/dsh-config-reload.cjs` additionalContext（config 回显进模型上下文） | medium | mitigate | 摘要只走固定五行：runtime/mode/hooks/workflow/models（canonical :132-157），值一律 `!== undefined` 过滤、逐字短行，零整文件 dump；读入经 `readConfigFileBounded`（hooks/lib/config-read.js:26——O_NONBLOCK 打开 :29、isFile 挡 EISDIR/ENXIO :36、`CONFIG_MAX_BYTES` 1MB EFBIG 上限 :14/:37、fd finally 关闭 :46-48，V5 控制）；config 为用户自有项目配置、无命令构造面（11-RESEARCH §Security Domain） | closed |
| T-11-02 | Denial of Service | `build/assets/dsh-config-reload.cjs` 退出码（桥 BLOCKING_EXIT_CODE = exit 2） | high | mitigate | fail-open 全矩阵：canonical 物理上零 `process.exit(2)` 路径（全文件仅 :33 散文提及），退出面全是 `process.exit(0)`（:58/:70/:79/:92/:100/:109/:125 + emit :164）；外层 try/catch 静默收束 :65-71；`emit` 单点 stdout + exit 0。机证：本审计实跑 `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs` → `ℹ tests 8 / pass 8 / fail 0 / skipped 0`（duration 1280.75ms）；八用例每条首断言 exit 0（:65/:82/:97/:111/:126/:141/:176/:193） | closed |
| T-11-03 | Denial of Service | 共享 reader + stdin 停滞（FIFO/超大 config / 永不关闭的 stdin） | medium | mitigate | 读档经 `readConfigFileBounded`（O_NONBLOCK 打开、isFile 挡 EISDIR/ENXIO、1MB EFBIG 上限、fd finally 关闭）；stdin 停滞守卫 `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS` 锁定 env 覆盖（canonical :52）、默认 8000ms 自灭 exit 0（:57-60）；用例 ⑦ 用 800ms 覆盖 + <2s 时间窗机证——本审计实测 859.71ms < 2000ms、exit 0、零输出；用例 ⑧ EISDIR throw 面静默（本跑 ✔）——两条 DoS 面都不能让 hook 进程驻留 | closed |
| T-11-04 | Spoofing | 适配器路径守卫（跨目录同名 config.json 冒充规划配置） | low | mitigate | 双守卫：`path.basename(filePath) !== 'config.json'` → 静默 exit 0（canonical :91-93）；`path.resolve(filePath) !== path.resolve(cwd, '.planning', 'config.json')` → 静默 exit 0（:98-101）——无关 config.json 不得冒充规划配置注入摘要；用例 ③ 跨目录同名钉死（本跑 ✔ exit 0 零字节） | closed |
| T-11-05 | Tampering | README/MIGRATION 覆盖率口径（含盲区句）与 dshmarket 潜在超卖 | low | mitigate | docs-consistency 顶层注册 23（21→23）：㉒（:781，README 双语旧口径四条禁语按半本负向 + 17 hooks/通道等效句/盲区句 per-half 正向）㉓（:814，MIGRATION 五类句逐字 + 等效从句 + 17-14 计数 + 盲区句）——本审计 grep：README zh/en 旧字面（`只有两类事件不触发`/`16 个 hook`/`Only two event types do not fire`/`16 hooks`）零残留；MIGRATION :401/:835 双语四行在场（五类事件句、PostToolUse `write|edit` 通道等效、盲区如实成文、「17 command hooks / 14 matchers」）；dshmarket 复核 `git diff --exit-code -- docs/dshmarket/README.md` = 零 diff、零新增卖点 | closed |

*Status: open · closed — open threats at or above block_on (high) count toward threats_open（现 0）。*
*Severity: critical > high > medium > low —— Disposition: mitigate / accept / transfer。*

---

## Accepted Risks Log

No accepted risks.（5/5 全部 mitigate 且 mitigation 在场验证——零接受风险条目。）

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-03 | 5 | 5 | 0 | gsd-security-auditor（compact contract，内联执行——委派深度 0 不可 spawn；DSH agent-34，security_asvs_level 1 / block_on high） |

### 审计注记（informational，非阻塞）

- **`GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS` env 覆盖是 test-injection-only 旋钮**：生产路径桥上按注册表 timeout 5 先落刀、二者皆 fail-open；payload 无法为子进程设 env——无利用面。默认 8000ms 与 5s 注册表 timeout 的关系如实标注在 canonical :49-51 与用例 ⑦ 注释。
- **hooks/workflow/models 三行回显整个子对象 `k=v` 列表**：隐私边界由 1MB 读档上限 + `!== undefined` 过滤约束，属 PLAN 声明的设计口径（五行固定摘要）——L1 验证在场；如需 L2/L3 深层追溯留待未来 asvs 升级时复核。
- **SUMMARY `## Threat Flags`（三份）**: 零条目——本 phase 全部新攻击面已映射至 T-11-01..05，无 unregistered_flag。

---

## Sign-Off

- [x] All threats have a disposition（5/5 mitigate）
- [x] Accepted risks documented in Accepted Risks Log（No accepted risks.）
- [x] `threats_open: 0` confirmed（block_on high：唯一 high 威胁 T-11-02 已 CLOSED）
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-03（自动决策口径：无 AskUserQuestion，按委托令取 recommended/fix——见 11-AUTO-DECISIONS.md 追加节）
