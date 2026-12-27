# Phase 16 Plan 02: UPG-02 canonical + 三档取证 Summary

status: complete — Task 1/2/3 全 passed；④ 档按根裁决 D-10（`NPM_CONFIG_REGISTRY=canonical`）重跑 exit 0；三档各 exit 0 + `gates: all passed (A/B/C)` + 身份双锚 1.26.0，六要素证据行齐。

## 每任务判定
- Task 1: PASS — registry 写入前现场重查 exit 0（16-02-registry.out，npmjs channel）；1.26.0 行 byte-exact 恰 1；五旧行(1.25/1.24/1.23/1.20.1/1.19.0)+协议段逐字节不动（git diff 双证：仅 +1 新行+备注行改动）；备注轴组更新；run-gates.sh `:-73`(:17/:99) 只读核实零触碰。
- Task 2: PASS — 缓存 double-hash==canonical 落位 `.build-cache/opengsd-gsd-core-1.26.0.tgz`；② 档 exit 0（`.build-cache integrity verified`）；① 档 exit 0（`GSD_TARBALL integrity verified`）；两档成功行 N=315 + gates + 双锚各留证（tier token 异字）。
- Task 3: PASS — 首轮 ④ 档镜像 lag（registry.antgroup-inc.cn latest=1.25.0、`@1.26.0` 404）exit 1 停报一次；根裁决 D-10 以 `NPM_CONFIG_REGISTRY=https://registry.npmjs.org/` 指回 canonical 后单块重跑：exit 0 + `build: fetched via npm pack` + gates + 残留 tgz 事后双哈希==canonical；缓存单块无条件归位、复算字节不变。

## 现场记录

HEAD sha:
e954b279df2092995212adfd3faa2009285230e7

- 成功形态（三档同值）: `build: fetched @opengsd/gsd-core@1.26.0, copied 77 trees, rewrote paths in 315 files, injected notes into 73 skills (73 total)` + `gates: all passed (A/B/C)`。
- N(rewrote)=315 实测（三档一致）、trees=77、skills=73 终值核实——16-03 BUILD.md:29 与 CHANGELOG bullet 取 **N=315**。
- 身份双锚（三档各取证）: `cat gsd-core/VERSION`==1.26.0 ∧ `runtime-identity --raw`==`{"packageName":"@opengsd/gsd-core","version":"1.26.0"}`（运维复核仍成立）。

### 六要素证据行

| 档 | tgz 绝对路径 | SHA-512(base64) | SHA-1 | exit | 档专属 stdout 标记 |
| --- | --- | --- | --- | --- | --- |
| ② cache | /home/admin/workspace/dsh-gsd/.build-cache/opengsd-gsd-core-1.26.0.tgz | de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg== | 19f2244a43a211f5b4615ae8ebd494bdb4d97d74 | 0 | `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` |
| ① tarball | 同 ② 文件（显式 GSD_TARBALL） | 同上（逐字节同源） | 同上 | 0 | `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` |
| ④ 在线 npm pack（NPM_CONFIG_REGISTRY=canonical） | /home/admin/workspace/dsh-gsd/.gsd-build-tmp/opengsd-gsd-core-1.26.0.tgz（残影，事后哈希） | de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg== | 19f2244a43a211f5b4615ae8ebd494bdb4d97d74 | 0 | `build: fetched via npm pack; unpacking with system tar` + 事后双哈希==canonical |

## 偏差与裁决
1. Task-1 gate2 pair 串裸 `|` 拼接与真实行 ` | ` 排版永不可能匹配（13-02 Deviation #1 同型）——按 fails_when 语义以完整行字节串执行，判据未放宽、严格度只增不减。
2. ④ 档渠道裁决（D-10）：首轮镜像未同步（60s×~4 探测确定性 404/ETARGET，非抖动）→ 按失败协议停报；根按 §9 可逆选型裁决以 `NPM_CONFIG_REGISTRY=canonical` 显式指回 canonical 重跑——该变量非三 GSD_* 离线档变量、不入「裸档」禁止面，字节证据严格更强（残留 tgz 直接为 canonical 字节）。首轮镜像失败原 stdout（16-02-tier4.stdout）与 mirror-* 件保留不抹史；镜像字节从未入证据。
3. D-11 兜底（canonical 失联→重试3×12s→硬停）本轮未触发：canonical 档 attempt=1 即 exit 0。

## Relay 16-03
- N=315（rewrote paths in 315 files）实测；BUILD.md:29 与 CHANGELOG bullet 用此值；77 trees / 73 total 与 gates 全绿三档成立。
- build.mjs 默认值仍 1.25.0（本计划零触碰，16-03 切换）；② 缓存与产物五树已 1.26.0 形态在位；16-DIFFS 树计数 tier 已转实测。
- ④ 档渠道裁决供 16-03/Phase 17 记账：镜像滞后期在线取件需显式 canonical 渠道（D-10 依据）。

## 文件与边界
- tracked 改动：THIRD-PARTY-NOTICES.md（+1 行、备注轴组）；.planning/: 16-02-SUMMARY.md、16-PLAN-CHECK.md（§9 裁决行）、N-AUTO-DECISIONS.md（D-10/D-11）、16-DIFFS.md（树计数 tier→实测，2 处）。
- 证据：/tmp/gsdupg-evidence/16-02-{registry,t1-gates,t1-gates2,cache-{hash,gate,place,restore},mirror-{probe,lag},tier2,tier1,tier4,tier2-identity,tier1-identity,tier4-canonical}.*（tier4.stdout=镜像失败首轮原档）。
- 边界：本波零 git 写；真实 ~/.dsh 零触碰；未跑全量 npm test（§5.12 取证波互斥铁律）。
