---
phase: 06-gsd-1-23-0
plan: [01, 02, 03, 04]
subsystem: docs
tags: [base-01, base-02, tier-evidence, gsd-tarball, build-cache, npm-pack, hollow-green, third-party-notices, d07]
requires:
  - phase: 06-gsd-1-23-0
    provides: "`06-AUDIT.md` 的 12 子项落位（已满足 5 / 缺口 7）与缺口→计划映射（§B/§E）"
provides:
  - "`BASE-01` 三档取件的逐档证据行：档名 / tgz 绝对路径 / SHA-512 / SHA-1 / exit code / 该档专属 stdout 行"
  - "`## 非缺口裁决`：③ `GSD_PACKAGE_DIR` 代码路径审阅、README 零改动、`tests/*.test.mjs` 零新增"
  - "`## 缓存归位复核`：④ 档窗口的移走前 / 归位后双哈希对照"
affects: [06-03, 06-04]
actuals:
  tokens: 0        # ← 本文件由 06-02 建骨架，06-03 定稿时按实测回填
  tasks: 0         # ← 同上
  commits: 0       # ← 同上
tech-stack:
  added: []
  patterns:
    - "取件档证据 = 档名 + tgz 绝对路径 + 双哈希（逐字节对照 `THIRD-PARTY-NOTICES.md`）+ exit code + 该档专属 stdout 标记行；单写 exit 0 不构成证据（`PROJECT.md:66`）"
    - "① 与 ② 共用 `checkTarballIntegrity`，但打印的 tier 名不同字 ⇒ 两档必须各跑一次（`fetchEngine()` 命中即止，`build.mjs:278-293`）"
    - "④ 档没有完整性门（`build.mjs:295-303` 只有落盘）⇒ 取到的 tgz 的双哈希是它唯一能证明「canonical 字节」的手段"
    - "gate A/B/C 的证据只取 `node build.mjs` 内嵌 spawn 的那行（`build.mjs:437-441` 传真 `GSD_STAGING_ROOT`）；单独跑 `tests/run-gates.sh` 是空心绿（gate B1 空转）"
status: draft
---

# Phase 06 — 三档取件证据册（`06-SUMMARY.md`）

> **建骨架：** 06-02 Task 2（①② 两档 + `## 非缺口裁决`）→ Task 3（④ 档 + `## 缓存归位复核` + README / tests 两条裁决）。
> **定稿：** 06-03（追加「既有改动（未认领）」与 Deferred / backlog，并把 frontmatter 的 `status` 置为最终态）。
>
> 采集时 HEAD 基线：`e449ddc` → 06-02 的两次构建 run 均在 `1fc0345`（Task 1 的 D-07 文本已落地）之后、Task 2 提交之前执行。分支 `main`。

**一句话：** `BASE-01` 点名的三个取件档（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各跑一次独立构建，每档一条可逐步重放的证据行 —— 不是一条 `exit 0`。

## 三档取件证据

> **表头列序是判据**（`06-CONTEXT.md:139`）：档位 / tgz 绝对路径 / SHA-512 / SHA-1 / exit code / 该档专属 stdout 行。
> 双哈希的 canonical 值取自 `THIRD-PARTY-NOTICES.md:8`（`@opengsd/gsd-core@1.23.0` 行），逐字节相等才算成立。

| 档位 | tgz 绝对路径 | SHA-512 | SHA-1 | exit code | 该档专属 stdout 行 |
| --- | --- | --- | --- | --- | --- |
| ① GSD_TARBALL（显式档） | `/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.build-cache/opengsd-gsd-core-1.23.0.tgz` | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` | `f86a165df902c5c5972d74cf1dabaf32d6e492dd` | `0` | `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`<br>`build: fetched via GSD_TARBALL; unpacking with system tar`<br>`gates: all passed (A/B/C)` |
| ② .build-cache（缓存档） | `/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.build-cache/opengsd-gsd-core-1.23.0.tgz` | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` | `f86a165df902c5c5972d74cf1dabaf32d6e492dd` | `0` | `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`<br>`build: fetched via .build-cache; unpacking with system tar`<br>`gates: all passed (A/B/C)` |

| ④ npm pack（在线档） | `/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.gsd-build-tmp/opengsd-gsd-core-1.23.0.tgz`（由 `build.mjs:297-301` 的 `npm pack --pack-destination .gsd-build-tmp` 落盘；缓存已在同一次执行里移走并归位，见 `## 缓存归位复核`） | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` | `f86a165df902c5c5972d74cf1dabaf32d6e492dd` | `0` | `build: fetched via npm pack; unpacking with system tar`<br>`gates: all passed (A/B/C)`<br>该档**没有完整性门**（`build.mjs:295-303` 只落盘再解包），故双哈希是它唯一能证明「取到 canonical 字节」的手段；`npm config get registry` 实测 `https://registry.npmmirror.com`（本机默认镜像），本次运行以 `npm_config_registry=https://registry.npmjs.org/` 锚定，但**判据只看双哈希** |

> 本表每一行都是**真的跑过的那一次**；三档各一次独立运行（`fetchEngine()` 命中即止，一次运行只能证明一档，`build.mjs:278-304`）。

### 逐档命令与共有收尾行

**① 显式档（`tier='GSD_TARBALL'`）**

```bash
GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs > /tmp/p6-t1.log 2>&1; echo "exit=$?"
```

- `exit=0`；日志 `/tmp/p6-t1.log`
- 该档专属：`build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` —— 与 ② 档的 `.build-cache integrity verified …` **不同字**，两档不可互替
- 取件：`build: fetched via GSD_TARBALL; unpacking with system tar`
- 共有判据（两档同文，故不用于区分档位）：`gates: all passed (A/B/C)`、`build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)`

**② 缓存档（`tier='.build-cache'`，默认路径、无 env）**

```bash
node build.mjs > /tmp/p6-t2.log 2>&1; echo "exit=$?"
```

- `exit=0`；日志 `/tmp/p6-t2.log`
- 该档专属：`build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`
- 取件：`build: fetched via .build-cache; unpacking with system tar`
- 共有判据：`gates: all passed (A/B/C)`、`… injected notes into 72 skills (72 total)`（同 ①）

**双哈希取证（①② 共用同一份文件，但各写各的证据行）**

```bash
shasum -a 1   .build-cache/opengsd-gsd-core-1.23.0.tgz
shasum -a 512 .build-cache/opengsd-gsd-core-1.23.0.tgz | awk '{print $1}' | xxd -r -p | base64
```

实测：`6,255,609 B` · SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd` · SHA-512(base64) `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` —— 与 `THIRD-PARTY-NOTICES.md:8` 的 `dist.shasum` / `dist.integrity` **逐字节相等**。

**④ 在线档（`tier='npm pack'`）—— 单块串行，挪走与归位在同一次执行里**

```bash
C=.build-cache/opengsd-gsd-core-1.23.0.tgz; B=/tmp/p6-cache-backup.tgz
mv "$C" "$B"                                   # ② 档命中即止 ⇒ 不挪走就永远到不了 ④
rm -f .gsd-build-tmp/opengsd-gsd-core-1.23.0.tgz   # 防 npm 写失败时哈希到上一轮旧文件
npm_config_registry=https://registry.npmjs.org/ node build.mjs > /tmp/p6-t4.log 2>&1
mv "$B" "$C"                                   # 用 `;` 串起来 ⇒ 归位无条件执行（不用 trap）
```

- `exit=0`；日志 `/tmp/p6-t4.log`
- 该档专属：`build: fetched via npm pack; unpacking with system tar`
- 共有判据：`gates: all passed (A/B/C)`、`… injected notes into 72 skills (72 total)`
- 取到的 tgz：`.gsd-build-tmp/opengsd-gsd-core-1.23.0.tgz`，`6,255,609 B`，SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`、SHA-512(base64) `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` —— 与 NOTICES 的 1.23.0 行逐字节相等，即**镜像下到的也是 canonical 字节**
- `npm config get registry` 实测 `https://registry.npmmirror.com`（本机默认镜像，`06-AUDIT.md` A14）；`build.mjs:297` 的 `npm pack` 不传 `--registry`，本次以 `npm_config_registry` 锚定 canonical —— 该 env 只是锚定手段，**判据是双哈希**（A5 未实证其子进程继承性）

## 缓存归位复核

> `D-02` 的硬前提：④ 窗口期内 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 处于缺失态；窗口关闭后必须**文件在、备份不在、双哈希不变**。缓存是 gitignored（`.gitignore:9`），所以 `git status` 不会替你发现它丢了。

| 检查点 | 实测 |
| --- | --- |
| 移走前 SHA-1 | `f86a165df902c5c5972d74cf1dabaf32d6e492dd` |
| 归位后 SHA-1 | `f86a165df902c5c5972d74cf1dabaf32d6e492dd`（不变） |
| 归位后 SHA-512(base64) | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==`（等于 canonical） |
| 归位后字节数 | `6,255,609 B`（与移走前同一份） |
| `/tmp/p6-cache-backup.tgz` | **不存在** —— 归位是 `mv` 回去，不是复制 |
| `git status --porcelain -- .build-cache` | 空（缓存仍未被跟踪） |
| ④ 窗口内的并发动作 | **无**：窗口内只跑了那一次 `node build.mjs`；未跑 `npm test` / `build-smoke`（其 WR-01 会往 `.build-cache/` 写篡改件，`tests/build-smoke.test.mjs:227-248`），也未跑任何其它构建 |

## 非缺口裁决

> 每一条都是「看起来像缺口，但按 `D-02` / `D-04` 不在本 phase 的举证面」，附仓内行号以便复核。

- **③ `GSD_PACKAGE_DIR` 不计作缺口。** `BASE-01` 原文只点名三档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`），`GSD_PACKAGE_DIR` 不在其中；按 `D-02` 只做**代码路径审阅**。审阅结论（`build.mjs:286-293`）：该档要求目标目录**同时**存在 `bin/install.js` 与 `package.json`，条件不满足时**不 return、直接落下一档**（`build.mjs:294` 之后进 ④ 的 `npm pack` 分支）；且它在探测顺序里排在 ② 档之后（`build.mjs:282` 的 `existsSync(cacheTgz)` 早于 `:286` 的 `pkgDirEnv`），所以「设一个不存在的 `GSD_PACKAGE_DIR` 来逼 ④ 档」无效。因此它在取源链上是「可选快捷档 + 条件不满足即降级」，没有需要举证的判据面 —— **本条不得被 06-04 读成 `BASE-01` 的未覆盖子项**。
- **`README.md` 本 phase 零改动。** 回滚示例死链（`README.md:43` / `:150` 指向 registry 上从未发布的 `1.20.1-2.dsh022`）与 `D-05` 的「插件版本 → DSH 精确版本」兼容表**均判 backlog**：前者是**三处联动**（示例 `:43`/`:150` + 散文 `:84`/`:191` + `CHANGELOG.md:29` 的 `## [1.20.1-2.dsh022] - 2026-11-27` 条目；只改示例会制造「示例指 `-1`、正文说 `-2` 引入 pin-per-rc」的新矛盾），且属事实准确性而非 `BASE-02` 的「版本对齐」；后者与 `BUILD.md:175` 的指针式纪律（单点真值，不抄第二份版本表）相冲突 —— 那正是 `BUILD.md:201` 烂掉三项的同一个病根。依据 `D-04`：只有使 `BASE-01/02` 判据变红的问题在 Phase 6 修。**落账归 06-03 Task 3 的 Deferred。**
- **`tests/*.test.mjs` 本 phase 零新增。** 给 D-07 的语义加守卫会把套件顶层注册数 58→59（`06-AUDIT.md` A17），连带 `BUILD.md:16` 的**两处**活体计数（「预期 58」与 `58/58` 自配对，各要求恰 1 处，`tests/docs-consistency.test.mjs:505-528`）与 CHANGELOG 措辞；而 `BASE-01/02` 原文不含「文档守卫覆盖率」。D-07 的语义正确性由 `06-VALIDATION.md:66` 的 Manual-Only 行（人工复核「回归档 / 非支持声明」两句是否都在）承保，不由断言承保。

## 全量套件

> `06-AUDIT.md` §B 第 6 行 / §E 指派：一次全量、记录**实测**的 tests / pass / fail / skip 四数（本节补第五个 `duration_ms`），**不为凑「52+」增删用例**。本节每个数字都从 `/tmp/p6-full.log` 尾部逐字抄录，不是推算值。

**命令与退出码（逐字）**

```bash
# 仓库根、串行、无并发（--test-concurrency=1 是必须的：build-smoke 会原地重建
# skills/ gsd-core/ hooks/ config/ scripts/，并发会让别的用例读到半写状态；
# docs-consistency ⑮ 断言的「三处齐备」指的就是这条串行约束）
node --test --test-concurrency=1 tests/*.test.mjs > /tmp/p6-full.log 2>&1; echo "exit=$?"
```

- **exit code:** `0`
- **跑的时刻:** 起始 `2026-11-27T16:19:13Z`（UTC），日志落盘 `2026-11-27T16:19:25Z`
- **日志:** `/tmp/p6-full.log`（66 行 / 7,634 B）

**五个实数（`/tmp/p6-full.log` 尾部逐字）**

| 项 | 实测 |
| --- | --- |
| `ℹ tests` | `58` |
| `ℹ pass` | `50` |
| `ℹ fail` | `0` |
| `ℹ skipped` | `8` |
| `ℹ duration_ms` | `7752.812375` |

同段另有 `ℹ suites 0` / `ℹ cancelled 0` / `ℹ todo 0`。

**跑前三项前置自检（实测值，不是假设）**

| 前置 | 命令 | 实测 |
| --- | --- | --- |
| ② 档缓存 tarball 在位 | `shasum -a 1 .build-cache/opengsd-gsd-core-1.23.0.tgz` | 文件在位，`6,255,609 B`，SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`（== canonical） |
| `DSH_UAT_LIVE` 未设置 | `env \| grep -c DSH_UAT_LIVE` | `0` |
| repo 内无宿主包 | `ls node_modules/@deepseek-ai/ \| wc -l` | `0`（目录为空） |

三者任一被破，skip 面就漂移，这组数字即失去可比性：缓存缺失会让 `build-smoke` 的 `canBuild`（`tests/build-smoke.test.mjs:42-51`，**只看这个文件是否存在**）判假 ⇒ 从「跑」变「skip」，skip 面 8→9、`ℹ pass` 50→49；`DSH_UAT_LIVE` 泄漏进来会让 7 条 live/hook 用例真跑（`ℹ skipped` 塌到 1）；宿主包非空会让 `plugin-boot` ① 从 skip 变跑。

**`build-smoke` 的两条真跑了、没有 skip —— 依据是 `ℹ skipped 8` 而不是 9**

10 个 `tests/*.test.mjs` 共 58 条顶层注册（`build-smoke 2` / `compat-matrix 9` / `context-budget 4` / `docs-consistency 16` / `pack-contents 4` / `plugin-boot 2` / `rewrite-map 7` / `row-probe 4` / `uat-harness 7` / `version 3`，合计 58）。日志**头两行**正是 `build-smoke` 的两条：

```text
✔ 真实构建 → 产物断言（76 树 / identity / 零 ~/.dsh / adapter 72×1 / hooks 桥接守卫） (6278.773709ms)
✔ WR-01 负向：②档 .build-cache 篡改 tgz → 完整性校验 fail-closed exit 2 (49.772667ms)
```

第一条是全仓唯一一次**真的构建**（`execFileSync('node', ['build.mjs'], …)`，`tests/build-smoke.test.mjs:65`，耗时 6.3 s）；第二条见下。若它被 skip，58 条里就没有任何一条真的构建过 —— 这正是本节要盯的那个「只差 1」的漂移。

### WR-01 负向（`BASE-01-d`）：门确实拒绝了它声称要拒绝的东西

`BASE-01` 的「② 档 exit 0」在负向面的对偶是：缓存被篡改时必须 **fail-closed `exit 2`**，且失败文案含 `checksum mismatch`。这条由全量套件的第 2 条用例提供，**没有手写篡改实验**（`06-AUDIT.md` §E：手跑会额外写 `.build-cache/`，与缓存完整性冲突）。

| 断言 | 实测 | 出处 |
| --- | --- | --- |
| 篡改 `.build-cache` 的 tgz 后构建 exit 2 | `✔`（`assert.equal(r.status, 2, …)`） | `tests/build-smoke.test.mjs:227`（用例）、`:240`（assert） |
| exit 2 来自 NOTICES 完整性校验，不是下游 gate | `assert.match(out, /checksum mismatch/, …)` 通过 | 同上 `:241` |
| 篡改件用完即还原（含中断残留） | 用例 `finally` 里 `rmSync` + `renameSync(backup, cacheTgz)` | 同上 `:243-249` |
| 跑完缓存仍是 canonical 字节 | SHA-1 仍为 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`，`.build-cache/` 无 `.smoke-backup` 残留 | 套件跑完后复测 `shasum -a 1` |

⇒ `BASE-01-d` 的机器证据在本节成立：门在「被篡改」这一侧真的红（exit 2 + `checksum mismatch`），在「未篡改」这一侧真的绿（①/②/④ 三档各自的 `integrity verified` / 双哈希对 NOTICES 逐字节相等）。

### 8 条 skip 的身份与理由（skip 不是 pass）

日志里 8 行以 `﹣` 开头的用例，逐条如下 —— 它们是**本 phase 的零证据面**，不得计入「58 条都跑过」：

| # | 用例（前缀） | 所属文件 | skip 理由（日志原文要点） |
| --- | --- | --- | --- |
| 1 | `① index.js apply 在 cordis effect 契约下不抛…` | `plugin-boot`（`tests/plugin-boot.test.mjs:28-45`） | `host packages (@deepseek-ai/dsh-*) are not installed in this checkout` |
| 2 | `③ UAT-01 / INST-01：零残留 /tmp home …` | `uat-harness` | `DSH_UAT_LIVE is not 1` + `DEEPSEEK_API_KEY is not in the process env` |
| 3 | `④ INST-02..05：受管面差集 …` | `uat-harness` | 同上 |
| 4 | `⑤ UAT-02 / UAT-03 …` | `uat-harness` | 同上 |
| 5 | `① UAT-04 commit 校验三段对照…` | `uat-harness`（hook 组） | `hook UAT requires: DSH_UAT_LIVE is not 1` |
| 6 | `② UAT-04 injection 扫描落日志…` | `uat-harness`（hook 组） | 同上 |
| 7 | `⑥ UAT-05 升级/回滚…` | `uat-harness` | 同 #2 |
| 8 | `⑦ UAT-06 三点启动开销…` | `uat-harness` | 同 #2 |

即 **7 条 `uat-harness`（无 `DSH_UAT_LIVE`）+ 1 条 `plugin-boot` ①（repo 无宿主包）** = 8。`uat-harness` 的 7 条在本地恒 skip，**不构成本 phase 的任何证据**（`06-AUDIT.md` A16/A17 与 `BUILD.md:16` 的括号说明同一口径）。

### `ℹ fail 0` 覆盖的是含真实构建的全量，不是子集

本 phase 出现过两个**更小的**口径，两者都不含 `build-smoke` 的真实构建，因此都不能顶替本节：

| 口径 | 规模 | 组成 | 缺什么 |
| --- | --- | --- | --- |
| `06-01` 的静态门（`06-AUDIT.md` A16） | **25 条**（`ℹ tests 25` / `pass 25` / `fail 0` / `skipped 0`） | `tests/docs-consistency.test.mjs`（16）+ `tests/compat-matrix.test.mjs`（9） | 不含 `build-smoke`（真实构建 + WR-01）、不含 `uat-harness` 与 `pack-contents` |
| `06-RESEARCH.md:64` 的「非构建套件 7 个文件」 | **45 tests / 44 pass / 0 fail / 1 skip** | `version`(3) + `docs-consistency`(16) + `compat-matrix`(9) + `context-budget`(4) + `rewrite-map`(7) + `row-probe`(4) + `plugin-boot`(2) | 同样不含 `build-smoke`（2 条）与 `uat-harness`（7 条） |

58 − 45 = 13 = `build-smoke` 2 + `uat-harness` 7 + `pack-contents` 4 ⇒ 两个子集与本节的差集就是「真实构建 + WR-01 负向 + 4 条 files 白名单用例」。**`ℹ tests 58` 这条在全量里是被 ⑯ 自校验过的**：⑯（`tests/docs-consistency.test.mjs:500-555`）在这一次跑里通过（`✔ ⑯ BUILD.md 的活体套件计数自校验…`），它断言 `BUILD.md:16` 的「预期 N」等于 `tests/*.test.mjs` 的顶层 `test(` 注册行总数 —— 所以「58」这个数不是抄来的，是同一次运行里自证的。

### 顺带记入 backlog（不修）：`BUILD.md:16` 括号里的算术

`BUILD.md:16` 逐字写「预期 58（tests 总数；本地无宿主包时 50 pass / 8 skip，CI 含宿主包 52 pass / 7 skip，live 环境 58/58）」。本轮实测成立的是前半段：**本地 50 pass / 8 skip**（本节五个实数）。而后半段 **52 pass / 7 skip** 与 58 不自洽 —— 52 + 7 = 59，正确应是 **51 + 7**（58 − 7 skip = 51 pass）。

**本轮 `BUILD.md` 零 diff**（`git status --porcelain -- BUILD.md` 为空），即：不改断言、不改活体计数去凑实测值。理由属 `D-04`：括号里那句是**文档算术**，不影响任何判据变绿/变红，故进 backlog（见 `## Deferred / backlog` 第 ⑦ 条），不在本 phase 的 diff 里。

## SC4 重装与两行可加载

> `ROADMAP.md` Phase 6 第 4 条 success criterion：「重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0」。
> **顺序不可颠倒**（`06-RESEARCH.md` §Pattern 3 / A1）：`file:` 是随 `files` 白名单过滤后的**打包冻结快照**，它不会替你构建 —— 跳过构建直接装，装进去的就是旧产物树字节，SC4 于是变成假绿。

### ① 重装前先构建（`node build.mjs`，取 ② `.build-cache` 档）

```bash
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd
node build.mjs > /tmp/p6-final.log 2>&1; echo "exit=$?"
```

- **exit code:** `0`；起点 `2026-11-27T16:22:36Z` → 终点 `2026-11-27T16:22:40Z`（UTC）；日志 `/tmp/p6-final.log`（64 行 / 3,779 B）
- 关键四行（逐字）：

| 行号 | 原文 |
| --- | --- |
| `:2` | `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` |
| `:3` | `build: fetched via .build-cache; unpacking with system tar` |
| `:63` | `gates: all passed (A/B/C)` |
| `:64` | `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)` |

> 这一次是**真 `GSD_STAGING_ROOT` 下的内嵌 gates**（`build.mjs:437-441` 把 `STAGING` 传进 spawn），所以 `gates: all passed (A/B/C)` 不是 `## A″` 那个空心绿；同时 ② 档的完整性标记行与双哈希、76 树、72 total 四件事在这一条命令里一起复证。

### ② 重装 gsdtest

```bash
dsh plugin --profile gsdtest add --force "file:$PWD"
```

- **exit code:** `0`；起点 `2026-11-27T16:22:47Z` → 终点 `2026-11-27T16:22:49Z`（UTC）；日志 `/tmp/p6-add.log`（11 行 / 490 B）
- 末行：`Done in 567ms using pnpm v12.11.2`；pnpm 另打了一条 `Agent skills awaiting approval: dsh-gsd@file:…` 的提示 —— 那是 pnpm 的审批提示，不影响行加载（证据二已证两行 load）。按 `PROJECT.md:66` 的纪律，**exit code 不作判据**，判据是下面的取值。
- 装的是**本仓产物**，不经 registry：`pnpm-lock.yaml:48-49` 的 `resolution: {directory: ../../../frontWorkspace/gsd-on-dsh/dsh-gsd, type: directory}`。

### 证据一 —— 引擎身份（两处独立取值，缺一不可）

| 取值处 | 命令（逐字） | 实测 |
| --- | --- | --- |
| 快照版本文件 | `cat $HOME/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION` | `1.23.0`（6 B，无尾换行） |
| 快照内 CLI 自报 | `node $HOME/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}` |

- **为什么要两处：** 只读文件证明**字节在**，只跑 CLI 证明**它可被执行**；两者同时成立才排除「文件在但加载的是别处」。
- **时序证据（证明「先构建后重装」真的成立）：** 快照内 `gsd-core/VERSION` 的 mtime = `2026-11-27T16:22:38Z`，落在本次构建窗口（`16:22:36Z`–`16:22:40Z`）内 ⇒ 装进去的字节来自**本次**构建，而不是 06-02 的旧产物树。
- 快照 `package.json`：`version 1.23.0-1.dsh022`、`engines.dsh 0.2.2-rc.5` —— 与 `pins.version` / `pins.lines.022.dshRange` 同值，`D-06` 的 rev 1 形态未被改动。

### 证据二 —— 两行可加载（`row-probe`）

**命令（逐字，含 `DSH_INSTALL_DIR` 的解析结果）**

```bash
H=$(npm root -g)/@deepseek-ai/dsh
# 解析结果 → /Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh
DSH_INSTALL_DIR="$H" node build/lib/row-probe.mjs --profile "$HOME/.dsh/profiles/gsdtest" --dsh 0.2.2-rc.5
```

**stdout 全文（3 行）+ exit code**

```text
row gsd: dsh-gsd@1.23.0-1.dsh022
row gsd-hooks-bridge: @deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5
row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host /Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh/node_modules/@deepseek-ai/dsh-app-boot)
```

- **exit code:** `0`
- **`DSH_INSTALL_DIR` 的解析结果：** `/Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh`。`row-probe.mjs:104-113` 的第三条候选把它拼成 `<dir>/node_modules/@deepseek-ai/dsh-app-boot/lib/index.js`，实测该文件存在；而主仓 `node_modules/@deepseek-ai/` 为空（前两条候选必然落空）⇒ 证据链上真正被加载的宿主求值器是**全局 dsh 自带的 `dsh-app-boot`**。
- **「两行可加载」是判据原话，不是「命令没报错」：** `row-probe` 的 finding 面（`pin-drift` / `incompatible` / `unresolved`）任一非空都会 exit `2`（`row-probe.mjs:115-197`）；本次 exit `0` 且收尾行是 `all 2 rows load`，插件行版本逐字为 `1.23.0-1.dsh022`（`D-06` 的 rev 1），桥包行为 `0.2.2-rc.5`。
- **没有跑 `build/lib/compat-probe.mjs`：** 按 `06-RESEARCH.md` Pitfall 8，它没有 `--host`、也不读 `DSH_INSTALL_DIR`，在本机结构性不可跑（repo 里没有宿主包），跑它只会得到一条与判据无关的红。

### 这一节证不了什么

**这是进程外证据，不覆盖运行期进程。** `runtime-identity` 与 `row-probe` 都是「读盘 + 起一个短进程」的判定：它们证明**磁盘上的快照**与**行的可加载性**，但**不**证明 3091 验证实例（`06-CONTEXT.md:131`）内存里的插件已被替换 —— 那个进程在重装之前就已启动，内存里仍是旧插件，任何运行期结论都要**重启**之后才成立。重启归 **Phase 9**（`06-AUDIT.md` §E 明写「不要为此重启 3091 实例（运行期结论归 Phase 9）」），本计划按该边界一次也没起停那个实例。