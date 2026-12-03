# Requirements: dsh-gsd

> Milestone v2.1 — FileChanged 补齐与 GSD 1.24.0 追齐(2026-12-02 起)。
> 需求源:预研方案 `.planning/research/MILESTONE-PLAN-2026-12-02.md`
> (研究固化件 SUMMARY/STACK/FEATURES/ARCHITECTURE/PITFALLS)。

## v2.1 Requirements

### GSD 1.24.0 追齐

- [x] **UPG-01** 三档取件各至少一次构建 exit 0,字节双哈希与 `THIRD-PARTY-NOTICES.md` 的 `@opengsd/gsd-core@1.24.0` 行逐字节一致(canonical npmjs 核对后写入);`fetched == staged == 1.24.0`(gate A 双锚:VERSION + runtime-identity),gates A/B/C 全绿
- [x] **UPG-02** 1.24 差异面回归:5 个变更 hook(`gsd-workflow-guard` / `gsd-agent-isolation-guard` / `gsd-secret-read-guard` / `gsd-context-monitor` / `gsd-read-injection-scanner`)+ 3 个共享 lib 以 1.24 形态通过桥接行为回归(uat-harness / bridge-gate);`GSD_SECRET_READ_GUARD_ON_CRASH=deny` 在 DSH 的可用性判明并记入差异表
- [x] **UPG-03** tracked 面版本联动:`package.json` / `build/assets/pins.json` / `build.mjs` 默认值 / `tests` 4 处锚点 / README 与 docs 中 `1.23.0-1.dsh022` 字样统一为 `1.24.0-1.dsh022` 且 `check-pins` 通过;全量测试 77 registered / fail 0(9 环境 skip 维持)
- [x] **UPG-04** 升级不变式守恒:72 skills == 72 commands(仅 capture/execute-phase/pause-work/resume-work 4 份内容变化);`references/context-budget.md` 与 50/65/75 阈值体系零改动;`read_context_budget` 在 1.24 引擎包上可用

### FileChanged 等效补齐

- [x] **CFG-01** 新增 DSH 方言适配器(canonical `build/assets/` + 构建拷贝进 `hooks/`):PostToolUse 载荷中仅当 `tool_input.file_path` 解析为 `<cwd>/.planning/config.json` 时输出「GSD config reloaded」摘要(runtime / mode / hooks / workflow / models 行);其余任何路径零输出
- [x] **CFG-02** 注册面:`build/assets/gsd-hooks.json` 的 PostToolUse `write|edit` 行追加第二命令(timeout 5s),产物 `config/gsd-hooks.json` 构建期同步;输出恒为 `hookEventName: "PostToolUse"`(桥按 expectedEventName 消费);总数 17 hooks / 14 触发组
- [x] **CFG-03** 失败语义 fail-open:非 JSON / 无输入 / 解析异常 / 不可读一律 exit 0 不阻塞会话;ENOENT →「deleted, falling back to defaults」、坏 JSON →「could not be parsed」;stdin 停滞 8s 保护(测试注入可覆盖)
- [x] **CFG-04** 测试与防漂移:`tests/hooks-config-reload.test.mjs` 8 用例(目标命中 / 非目标静默 / 跨目录同名校验 / 坏 JSON / ENOENT / envelope 字段 / stdin 停滞 / 异常 exit 0)全绿;docs-consistency 锚点同步;连跑两次构建字节等值(适配器不被构建抹掉)
- [x] **CFG-05** 文档诚实口径:README 中英两半改为「仅 `PreCompact` 不触发;`FileChanged` 经 PostToolUse `write|edit` 通道等效生效」,盲区(外部编辑器 / bash 直改,宿主无 file-watch 事件)如实成文;`docs/MIGRATION.md` 401/835 两半同步;`docs/dshmarket/README.md` 复核

### 发布与验证

- [x] **PUB-01** 版本与发布规则:`1.24.0-1.dsh022` 命名过 `check-pins`;发布面三件沿 v2.0 先例(npm `latest` + `1.23.0-1.dsh022` deprecate、GitHub Release `--target` 发布树、dshmarket 条目/PR)
- [x] **PUB-02** 发布前本地门:全量测试 + `build-smoke` + `row-probe` + `plugin-boot` + `pack-contents` + 测试 profile 实装(72 skills 可见、`read_context_budget` 可用、新 hook 载荷 live probe)
- [x] **PUB-03** 状态句与发布字节:README / CHANGELOG / PROJECT / MILESTONES 状态句更新;发布字节验证沿用 v2.0 口径(registry tgz sha1 == dist.shasum 等)

## Out of Scope

- **原生 file-watch 方案(方案 B)** — DSH 无公开 file-change 事件,自建 watcher 依赖内部 seam 风险高;保持 hook 通道 + 盲区如实标注,条件成熟(宿主公开事件)再原生化
- **PreCompact** — DSH 宿主压缩无任何事件/挂钩点,`read_context_budget` 已覆盖大半影响;须等 DSH 上游
- **更新横幅(shell-command systemMessage)** — 用户裁定:GSD 在 DSH 随插件版本更新,横幅无存在意义;DSH 桥本就不消费 systemMessage
- **`workflow.advisor_prefilter`** — Claude Code session advisor 专有机制,DSH 无对应物;默认关零影响,不实现
- **bash / 外部编辑器直改 config.json 的检测** — 无宿主事件渠道,不实现;以 CFG-05 文档标注盲区

## Traceability

| REQ-ID | Phase | Status |
| --- | --- | --- |
| UPG-01 | Phase 10 | validated |
| UPG-02 | Phase 10 | validated |
| UPG-03 | Phase 10 | validated |
| UPG-04 | Phase 10 | validated |
| CFG-01 | Phase 11 | validated |
| CFG-02 | Phase 11 | validated |
| CFG-03 | Phase 11 | validated |
| CFG-04 | Phase 11 | validated |
| CFG-05 | Phase 11 | validated |
| PUB-01 | Phase 12 | validated (ready-state; publish deferred) |
| PUB-02 | Phase 12 | validated (ready-state; publish deferred) |
| PUB-03 | Phase 12 | validated (ready-state; publish deferred) |
