# Phase 9 — 真实会话 UAT（VER-02 / VER-03）

**前置**：重启 3091 验证实例，让进程加载 `dsh-gsd@1.23.0-1.dsh022`（含 `read_context_budget`）。

```bash
# 重启（在另一个终端；当前会话会断，重连即可）
lsof -nP -iTCP:3091 -sTCP:LISTEN   # 记下 PID
kill <PID>
dsh gsdtest --port 3091 --no-open
```

## 用例 1 — 工具已注册且返回真读数（CTX-01/02）

在**新会话**里对 agent 说：

> 调用 read_context_budget 工具（不要用别的工具），把返回的 JSON 原样贴出来。

判据：

- [ ] 返回含 `available: true`、`usedPct`、`pressureTokens`、`contextWindow`、`level`、`remainingToCompactionPct`
- [ ] `pressureTokens / contextWindow * 100` 与 `usedPct` 四舍五入到 1 位小数一致
- [ ] 连续调用两次，第二次的 `pressureTokens` ≥ 第一次（同一会话单调不减）

## 用例 2 — 与宿主同源（VER-02）

- [ ] `contextWindow` 与宿主记录一致：同一会话日志里 `request/context` 事件的 `contextWindow`

```bash
S=~/.dsh/sessions/<工作目录 slug>/<session-id>/session.v4.jsonl.zstd
zstd -dc "$S" | grep -o '"contextWindow":[0-9]*' | tail -1
```

- [ ] `pressureTokens` 与 Web UI 的 context 指示（同一会话）同量级；两者都是 `ctx.tokenMeter` 的口径，若有差异需记录差值

## 用例 3 — 跨 50% 的 advisory（CTX-04 / VER-02）

- [ ] 灌入大内容（例如让它读几个大文件 / 长日志）把 `usedPct` 推过 50%
- [ ] 在下一个波界（`/gsd-progress` 或 `gsd-execute-phase` 的检查点）agent 主动调用 `read_context_budget` 并按 `notice` 给出「收尾 / 腾挪」建议
- [ ] 确认它**不硬拦**：用户坚持继续时 agent 仍可继续（advisory only）

## 用例 4 — 降级路径（CTX-03，可跳过）

- [ ] 在没有 `tokenMeter` 的 profile（例如只挂 `@deepseek-ai/dsh-base` 的最小 profile）里，工具返回 `available:false` + `reason`，且 **72 个技能照常加载**
      （这一条加载期隔离已在 3199 临时实例上验过：插件干净 boot、零 warn/error）

## 回归门（VER-03）

```bash
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd
node build/lib/check-pins.mjs --offline           # pins: all consistent
node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5
node --test --test-concurrency=1 tests/*.test.mjs # 56 tests / 49 pass / 7 skip
```

- [ ] 以上三条全绿
- [ ] `dsh plugin --profile gsdtest why dsh-gsd` 仍是单版本
- [ ] 72 个 `gsd-*` 技能可见，`/gsd-health` 的 context 自检段可读

## 记录表

| 用例 | 结果 | 证据 |
| --- | --- | --- |
| 1 工具返回 | 待跑 | |
| 2 同源 | 待跑 | |
| 3 跨 50% advisory | 待跑 | |
| 4 降级 | 加载期已验（3199 两次干净 boot，零 error/warn） | `7e9955e` 修复后 + `80d2f9f` 注入对齐后各一次 |
| 回归门 | 源码态已验（58 tests / 50 pass / 8 skip；check-pins、row-probe 绿） | `1311d51` 后全量复跑 |
| CI 单元（矩阵 install-ok 格） | 已在本机模拟通过 | npm 装 dsh@0.2.2-rc.5 → `plugin add "file:$PWD"` → row-probe exit 0 |

---
*Created: 2026-11-27 · 对应 ROADMAP Phase 9 / REQUIREMENTS VER-02、VER-03*