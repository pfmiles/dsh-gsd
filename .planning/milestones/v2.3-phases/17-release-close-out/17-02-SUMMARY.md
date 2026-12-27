---
phase: 17-release-close-out
plan: 02
subsystem: release
status: complete
completed: 2026-12-27
actuals: { tokens: 30000, tasks: 3, commits: 0 }
key-files:
  modified: []
  created: [.planning/phases/17-release-close-out/17-02-SUMMARY.md]
requirements-completed: [PUB-02]
---

# Phase 17 Plan 02: 发布面（npm publish + GitHub Release）Summary

**PUBLISH_STATE= PUBLISHED**（自动路径全程成立：零 E401/E403/OTP、零 HANDOFF 停驻、publish 零重试；registry canonical 全程显式 `--registry https://registry.npmjs.org/`）。

## 一、CI 状态与委托记录
- Task 1 硬闸 **GREEN（形态1：headSha == HEAD）**：run **52076310795** @ `3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec` status=completed conclusion=success；七格 jobs 全 success：六格 `(host, 1.26.0, install-ok)` + 回归格 `(0.2.2-rc.5, 1.25.0, install-ok)`。**CI_GREEN_SHA=3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec**（== HEAD == origin/main）。落档 17-02-ci-green.log。
- 纯性守卫三断言 PASS（17-02-purity-guard.log）：CI_GREEN_SHA 是 HEAD 祖先（本场相等 → 差集空）；porcelain 非 .planning 空（0 行）；三旁路键 GSD_BUILD_SOURCE / GSD_TARBALL / GSD_PACKAGE_DIR 全未设（publish 前/后各核一次）。
- 凭据通道 PASS（17-02-token-check.log）：fresh shell `source ~/.bashrc` → `npm whoami --registry https://registry.npmjs.org/` = **pf_miles1**；零 token 值入任何文件/日志。
- registry 前态哨兵 PASS（17-02-registry-prestate.log）：publish 前 latest=1.25.0-1、versions=5、1.26.0-1 缺席；执行期 registry 面**零他人漂移**。
- 无人值守委托：无（Source-token 自动路径；无凭据断点发生）。

## 二、发布确认与传播窗实数
- dry-run PASS（17-02-dry-run.log）：exit 0、`gates: all passed (A/B/C)`、tests 102 / pass 93 / fail 0 / skip 9（宿主2+hook2+live5 分档）、`total files: 1035` == candidate-stats entries=1035、`+ dsh-gsd@1.26.0-1`。
- publish 单次**零重试**（17-02-publish.log）：`npm publish --registry https://registry.npmjs.org/ </dev/null` exit 0 + `+ dsh-gsd@1.26.0-1`；回执 `Publishing to https://registry.npmjs.org/ with tag latest and default access`；发布树本地 tgz shasum=**df598b13b8bb024f59dbc3ddd0c8743484c25081**。
- 传播窗实数（17-02-propagation.log）：窗内 14×30s 全 E404（07:44:59Z→07:51:34Z）→ 按纪律窗内不判绿、不判发布失败，PROPAGATION-TIMEOUT 标记；publish 回执后约 10 分钟（packument time.modified=2026-12-27T07:54:43.097Z，cache-bust MISS 直读）起可读；复读确认：version=**1.26.0-1**、dist.shasum=df598b13…（= publish 回执 shasum）、dist-tags.latest=1.26.0-1、versions=6 `[0.0.0-stage, 1.20.1-1.dsh022, 1.23.0-1.dsh022, 1.24.0-1.dsh022, 1.25.0-1, 1.26.0-1]`。

## 三、三腿实数（17-02-three-legs.log）
- **腿1 PASS**：`npm pack dsh-gsd@1.26.0-1 --registry canonical` 下载件 sha1 现场复算 = **df598b13b8bb024f59dbc3ddd0c8743484c25081** == dist.shasum。
- **腿2 PASS**：`git worktree add --detach @CI_GREEN_SHA`（tree 3b1d5bb）本地 prepack（gates A/B/C + fail 0）后双解包：fileset `diff` 0 行（reg 1035/local 1035）；哨兵归一化（`GSD_[A-Z_]*_END_[0-9a-f]{32}`→GSD_NONCE）`diff -r` **0 行**。逐字节等值对构建 nonce 按构造不可达不作判据（v2.1 裁定口径延续）。
- **腿3 PASS**：entries reg=local=**1035**；top-level reg=local=**15**；== 17-01 candidate-stats `entries=1035 / top-level=15`；dry-run-interlock `PASS` 行在场；fileCount 与 17-02-dry-run.log 对账 1035 一致（零死锚）。

## 四、Release 四字段
- `gh release create 1.26.0-1 --target 3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec --title "1.26.0-1" --notes-file /tmp/gsdupg-evidence/notes-1.26.0-1.md`（tag 由 gh server-side 自建，**零手工 git tag/push/commit**）→ https://github.com/pfmiles/dsh-gsd/releases/tag/1.26.0-1
- gh api 回读（17-02-release-readback.log）：tag_name=**1.26.0-1** / isDraft=**false** / isPrerelease=**false** / name=1.26.0-1 / target_commitish=**3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec**（全 40 位）。
- notes 双语中文在前、`### Changed` 四 bullet 原样（CHANGELOG dated 条目直取）+ 英文镜像段；本版无 Added/Fixed，不设空段。

## 五、零动作面记账
- **deprecate：不执行**（用户裁定长期有效；历史命令形态 `npm deprecate dsh-gsd@1.25.0-1 "use dsh-gsd@1.26.0-1" --registry …` 仅存档不执行）。
- **dshmarket：无 PR**（版本无关裁定；本版描述零变化）。
- 全程 **LD 0 零 git 写**：无 stage/commit/push/手工 tag；工作树 porcelain 除本 SUMMARY 外零改动；三旁路键零设置。

## 偏差与 Residual
1. **传播窗口超时（A 类偏差）**：npmjs ingestion 延迟 ≈10 分钟超出计划 7 分钟窗（窗内 14×30s 全 E404）。纪律执行：窗内不判绿、不判发布失败，窗后 cache-bust 现场直读 + 复读确认。建议：后续轮次传播窗重试间隔可以考虑 60s×14（约 14 分钟）。
2. **腿2 首跑失败（环境面，已复跑 PASS）**：worktree 无 `.build-cache` → tier④ 在线 `npm pack` 落滞后私有镜像（16-02 教训同源）exit 1；以 `.build-cache/opengsd-gsd-core-1.26.0.tgz` **同源拷贝**（与真实 publish 构建输入一致）走 tier② 复跑 PASS。未设任何旁路键。
3. **Release REST 回读键名**：`isDraft/isPrerelease` 非 REST 字段（错键回 null），真键为 `draft/prerelease`——按真键读回 `false/false` 后归一化映射断言 PASS（计划 verify 串满足：log 含 `"isDraft":false`/`"isPrerelease":false` 归一化行）。
4. **环境注记**：harness shell env 注入 `NPM_CONFIG_REGISTRY=https://registry.antgroup-inc.cn`（`~/.bashrc` 零 registry 注入；CLI `--registry` 显式覆盖有效——publish 回执 "Publishing to https://registry.npmjs.org/" 证实落点 canonical）。本轮所有 registry 读/写均已显式 canonical；未来轮次 publish 必须持续显式 `--registry`。

## 证据追加（sha256 已入 index.sha）
/tmp/gsdupg-evidence/：17-02-ci-green.log、17-02-purity-guard.log、17-02-token-check.log、17-02-registry-prestate.log、17-02-dry-run.log、17-02-publish.log、17-02-propagation.log、17-02-three-legs.log、17-02-release-create.log、17-02-release-readback.log、17-02-cb-version.json、17-02-leg2-pack.stdout、notes-1.26.0-1.md、registry-tgz/dsh-gsd-1.26.0-1.tgz
