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

> **④ 在线档（`npm pack`）的行留空待填：** 它必须先临时移走 `.build-cache` 的唯一副本才能命中（`build.mjs:282` 早于 `:286`），由 06-02 Task 3 在同一次执行里「移走 → 构建 → 归位 → 复核」，见 `## 缓存归位复核`。**未实测的档不在本表出现** —— 本表的每一行都是跑过的那一次。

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

## 非缺口裁决

> 每一条都是「看起来像缺口，但按 `D-02` / `D-04` 不在本 phase 的举证面」，附仓内行号以便复核。

- **③ `GSD_PACKAGE_DIR` 不计作缺口。** `BASE-01` 原文只点名三档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`），`GSD_PACKAGE_DIR` 不在其中；按 `D-02` 只做**代码路径审阅**。审阅结论（`build.mjs:286-293`）：该档要求目标目录**同时**存在 `bin/install.js` 与 `package.json`，条件不满足时**不 return、直接落下一档**（`build.mjs:294` 之后进 ④ 的 `npm pack` 分支）；且它在探测顺序里排在 ② 档之后（`build.mjs:282` 的 `existsSync(cacheTgz)` 早于 `:286` 的 `pkgDirEnv`），所以「设一个不存在的 `GSD_PACKAGE_DIR` 来逼 ④ 档」无效。因此它在取源链上是「可选快捷档 + 条件不满足即降级」，没有需要举证的判据面 —— **本条不得被 06-04 读成 `BASE-01` 的未覆盖子项**。