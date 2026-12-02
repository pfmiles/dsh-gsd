# Phase 10: GSD 1.24.0 追齐 - Pattern Map

**Mapped:** 2026-12-02
**Files analyzed:** 10（9 tracked 修改 + 1 untracked 新产物）
**Analogs found:** 10 / 10（全部为「同文件现状 + Phase 06 升级先例」自类比）
**Source of truth:** 10-RESEARCH.md F-1..F-8（2026-12-02 现场核对）、§Canonical Registry Facts（VERIFIED）、§Recommended Implementation Sequence U1-U7。所有行号为当前磁盘行号（已复核）。

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|------|------|-----------|----------------|-------|
| THIRD-PARTY-NOTICES.md | config (SBOM) | file-I/O (构建期读取) | 自身 :6-:12 行格式（Phase 06 先例） | exact |
| build.mjs | service (构建管线) | batch/transform + file-I/O | 自身 :319-:321 / :453（Phase 06 先例） | exact |
| build/assets/pins.json | config (版本单一真值) | file-I/O (check-pins 读取) | 自身 :3/:35-:38 | exact |
| package.json | config (执行真值) | file-I/O | 自身 :3 | exact |
| tests/version.test.mjs | test (锚守卫) | batch | 自身 :51-:62 + compat-matrix.test.mjs ② | exact |
| tests/docs-consistency.test.mjs | test (锚守卫) | batch | 自身 :137-:164 / :366-:376 | exact |
| CHANGELOG.md | doc (发布叙事) | file-I/O | 自身 :7-:31 + docs-consistency :152 六类闭集 | exact |
| BUILD.md | doc (构建契约) | file-I/O | 自身 12 锚行（:10/:14/:26/:35/:37/:39/:142/:155/:159/:171/:172/:195） | exact |
| .github/workflows/compat-matrix.yml | config (CI 矩阵) | event-driven (push/PR) | 自身 :25-:33 | exact |
| .build-cache/opengsd-gsd-core-1.24.0.tgz | 构建缓存（新，untracked） | file-I/O (② 档取件) | 既有 `1.23.0.tgz`（U1 命令） | exact |

---

## Pattern Assignments

### 1. THIRD-PARTY-NOTICES.md（config, file-I/O）
**当前 :8（必须精确匹配的既有行，勿动）:**
```
| @opengsd/gsd-core | 1.23.0 | f86a165df902c5c5972d74cf1dabaf32d6e492dd | sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |
```
**编辑模式:** 在 :8 上方（:7 `| ---- |` 之下）插入新行（行序无关，`checkTarballIntegrity` 按前缀查找）：
```
| @opengsd/gsd-core | 1.24.0 | 468084a01814a4e41702df73e63a5506a64dd146 | sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |
```
- 1.23.0 / 1.20.1 / 1.19.0 三行**逐字节不动**（1.23.0 行晋级为回归档证据）。
- :12 备注行追加 1.24.0 条目：「1.24.0 行 2026-12-02 核对，矩阵 GSD 轴当前值；1.23.0 行 2026-11-27 核对，轴第二值」——Phase 06 先例：每行各记核对日期。
- **序约束（Pitfall 1）:** 此文件必须最先落（U1），否则任何构建 `no record for @opengsd/gsd-core@1.24.0` → exit 2 fail-closed。

### 2. build.mjs（service, batch）
**当前 :319-:321:**
```javascript
  // ① GSD_VERSION（默认 1.20.1；格式强校验）
  const GSD_VERSION = env('GSD_VERSION') || '1.23.0'
  if (!/^\d+\.\d+\.\d+$/.test(GSD_VERSION)) {
```
**编辑模式:** :319 注释 `默认 1.20.1` → `默认 1.24.0`（陈旧串修正）；:320 字面量 `'1.23.0'` → `'1.24.0'`（**唯一功能性改动**，升级 = 只改 :320 字面量）。:321 regex **逐字节不动**。
- **勿动:** :346（「取到 1.23.0 却 stage 出 1.20.1」**历史事故叙事**）、:363（同事故叙事）、:453 成功行模板（`@${GSD_VERSION}` 变量，无字面量）。
- :324 `WORK` 指向 `.gsd-build-tmp`——构建前 `rm -rf .gsd-build-tmp`（Pitfall 2，残留会合并旧树）。

### 3. build/assets/pins.json（config, 单一真值）
**当前 :3 / :35-:38:**
```json
  "version": "1.23.0-1.dsh022",
...
    "gsd": [
      "1.23.0",
      "1.20.1"
    ]
```
**编辑模式:** :3 → `"1.24.0-1.dsh022"`；matrix.gsd 轴 Q2 建议形 `["1.24.0", "1.23.0"]`（回归档留 1.23.0，缓存伴随、成本低；备选 `["1.24.0","1.20.1"]` 与 LOCK-C 反之联动）。`lines.022` / `tested` / `matrix.dsh` 块**逐字节不动**。

### 4. package.json（config, 执行真值）
**当前 :3:** `  "version": "1.23.0-1.dsh022",` → **`"1.24.0-1.dsh022"`**。其余 60 行逐字节不动（engines.dsh `"*"` / publishConfig / 三条 scripts `--test-concurrency=1` 维持，Pitfall 7）。

### 5. tests/version.test.mjs（test, batch）
**当前 :53-:54:**
```javascript
  assert.equal(validateVersion('1.20.1-1.dsh022', pins), true, '当前行 + 轴内 gsd 应为 true')
  assert.equal(validateVersion('1.23.0-1.dsh022', pins), true, '当前行 + 当前 gsd 轴值应为 true')
```
**编辑模式（轴 = [1.24.0, 1.23.0] 时，两处联动）:** :53 → `validateVersion('1.23.0-1.dsh022', pins), true, '当前行 + 轴第二值（回归档）应为 true'`；:54 → `validateVersion('1.24.0-1.dsh022', pins), true, '当前行 + 当前 gsd 轴值应为 true'`。**陷阱:** 1.20.1 出轴后 :53 现存断言（1.20.1==true）必红——不能只改 :54。:60（1.16.0 不在轴 false）语义不变，可留。

### 6. tests/docs-consistency.test.mjs（test, batch）
**三处精确替换（其余 769 行不动）:**
- :138 `assert.equal(pkg.version, '1.23.0-1.dsh022')` → `'1.24.0-1.dsh022'`
- :156-:159（regex 与首条目断言，regex **逐字节不动**）: :159 `assert.equal(m[1], '1.23.0-1.dsh022')` → `'1.24.0-1.dsh022'`
- :373 断言文案串 `'（本包 \`1.23.0-1.dsh022\` 就是）在写网络之前硬拒'` → `'1.24.0-1.dsh022'`（纯 in-file 文案，不读 README）
- :152 `CHANGELOG_SECTIONS` 六类闭集**勿动**；:161-:163 小节检查随之自动约束 CHANGELOG 新条目只用六个小节名。

### 7. CHANGELOG.md（doc, 发布叙事）
**当前 :7-:9:**
```
## [Unreleased]

## [1.23.0-1.dsh022] - 2026-12-01
```
**编辑模式（Q1 建议：本 phase 就翻，Phase 12 只收口）:** 把 `## [Unreleased]` 头替换为新 dated 条目（或在其上方插入并保留 Unreleased 头；docs-consistency ⑧ regex `^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$` 取**首个** dated 条目，两法皆绿）：
```
## [1.24.0-1.dsh022] - 2026-12-0X

### Changed
- 包内引擎升级到 `@opengsd/gsd-core@1.24.0`（skills 仍 72 个；路径改写面 N → M 个文件，按构建 stdout 实填），`build.mjs` 默认 `GSD_VERSION` 1.23.0 → 1.24.0。
- `THIRD-PARTY-NOTICES.md` 新增 1.24.0 canonical `dist.shasum` / `dist.integrity`（registry.npmjs.org 核对）。
- compat-matrix 的 GSD 轴由 `[1.23.0, 1.20.1]` 改为 `[1.24.0, 1.23.0]`（当前引擎 + 上一个引擎）。
- 版本串 `1.23.0-1.dsh022` → `1.24.0-1.dsh022`：换 gsd-ver 时 rev 归 1（延续旧条目叙事）。
```
- **勿盲改:** :9 以下的全部历史条目（含 :26 退役叙事、:31「rev 归 1」叙事）**逐字节保留**；新条目 keep-a-changelog 六小节闭集内。

### 8. BUILD.md（doc, 构建契约）—— 12 锚行全换 1.24.0
| 行 | 当前（锚） | 改为 |
|----|-----------|------|
| :10 | `# 全量重建（默认 GSD_VERSION=1.23.0，…）` | `GSD_VERSION=1.24.0` |
| :14 | `GSD_VERSION=1.23.0 GSD_TARBALL=…/opengsd-gsd-core-1.23.0.tgz` | 两处 1.23.0→1.24.0（含 tgz 文件名） |
| :26 | 成功形态 `…@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)` | `@1.24.0` + **改写数按 U3 构建 stdout 实填（勿猜）**；`76 trees` / `72 skills (72 total)` 为不变式（Pitfall 6 / M-1），保持 |
| :35 | 表「默认值 \| `1.23.0`」 | `1.24.0` |
| :37 | 示例 `GSD_VERSION=1.23.0 node build.mjs` | `1.24.0` |
| :39 | 「要么用默认 `1.23.0`」 | `1.24.0` |
| :142/:144-:147 | `1.23.0 canonical 记录（SBOM 行…）` 表 | 标题 1.24.0；shasum `468084a01814a4e41702df73e63a5506a64dd146`、integrity `sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw==`；日期 `2026-12-02`（更正现表 2026-11-10 陈旧日期） |
| :155 | `node build.mjs（全量重建，默认 GSD_VERSION=1.23.0）` | `1.24.0` |
| :159 | `…"version":"1.23.0"}` | `"1.24.0"` |
| :171 | `1.23.0`（`1.23.0-1.dsh022` 前缀） | `1.24.0`（`1.24.0-1.dsh022` 前缀） |
| :172 | rev 示例 `1`（`1.23.0-1.dsh022`） | `1`（`1.24.0-1.dsh022`） |
| :195 | `dsh-gsd@1.23.0-1.dsh022   # 回滚` | `dsh-gsd@1.24.0-1.dsh022`（:194 升级例 `1.20.2-1.dsh022` 无 1.23.0 串，不动） |
- **勿动（历史/负向例）:** :23/:82/:120-:126/:137/:140/:160（1.20.1 交叉核对与失败例，留作回归文档）。
- 与 LOCK-E 联动：:26 的改写数必须与 build-smoke 实测一致。

### 9. .github/workflows/compat-matrix.yml（config, event-driven）
**当前 :27-:33（7 格字面，match 用整格行）:**
```yaml
          - { dsh: "0.2.2-rc.1", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.2", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.3", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.4", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.5", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.1-rc.5", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.5", gsd: "1.20.1", expect: install-ok }
```
**编辑模式（轴 [1.24.0, 1.23.0]）:** :27-:32 六格 `gsd: "1.23.0"` → `gsd: "1.24.0"`（dsh 值 / `expect: install-ok` 逐字节不动）；:33 `gsd: "1.20.1"` → `gsd: "1.23.0"`（回归档格 = 轴 [1]）。若轴选 [1.24.0, 1.20.1]，则 :33 不动、六格换 1.24.0。
- 散文同步（**非 gate 守卫**，执行期自行校）：:18-:21 注释里「1.20.1 引擎」叙事随轴第二值更新为 1.23.0；:20「支持 1.20.1 引擎」句同步。
- 变化即被 compat-matrix.test ②（pins 派生期望）守卫——漂移必红。

### 10. .build-cache/opengsd-gsd-core-1.24.0.tgz（新产物，untracked local）
**Analog:** 既有 `.build-cache/opengsd-gsd-core-1.23.0.tgz`（6,255,609 B）——保留不动（回归档取证仍需要）。
**取得（U1）:** `npm_config_registry=https://registry.npmjs.org npm pack @opengsd/gsd-core@1.24.0` → 落位 `.build-cache/` → 按 notices :8 新行 sha512+sha1 逐字节复核后才可作为 ② 档证据。**不入提交**（U7 断言 git status 仅 tracked 面 9 文件——缓存属忽略面）。

---

## Cross-File Lock-Step Constraints（执行波序硬锁）

1. **LOCK-A 完整性链（序第一）:** THIRD-PARTY-NOTICES 1.24.0 行 → `.build-cache/1.24.0.tgz` → `build.mjs:320` → ①/② 档构建。notices 未先落 → build exit 2（`no record`），**fail-closed 不可负向绕行**（U1 必须最先）。
2. **LOCK-B 版本真值链（同波翻转，值 `1.24.0-1.dsh022`）:** pins.json:3 ↔ package.json:3 ↔ docs-consistency:138/159 ↔ CHANGELOG 首条目 → 同波 `node build/lib/check-pins.mjs --offline` exit 0（`pins: all consistent (line dsh022)`）。任何一侧旧值即红。
3. **LOCK-C 矩阵轴链:** pins.json matrix.gsd 轴 ↔ compat-matrix.yml :27-:33（**必 7 格同步**，轴 [1] 值与 :33 同值）↔ version.test.mjs :53/:54 ↔ compat-matrix.test ② 派生期望（改 pins 不改 yml → 测试红；改 yml 不改 pins → check-pins 红，两侧夹逼）。
4. **LOCK-D 发布叙事链:** CHANGELOG 首条目 `## [1.24.0-1.dsh022] - <date>` == package.json:3（docs-consistency ⑧）；小节名 ∈ 六类闭集；历史条目字节不动。
5. **LOCK-E 构建数字链:** BUILD.md:26 成功形态「copied 76 trees / 72 total」不变式守恒（M-1/Pitfall 6，断言在 build-smoke）；「rewrote paths in N files」按 U3 实测 stdout 实填——**先取证后落笔**。
6. **LOCK-F 基线收口:** 升级完成后全量 `npm test` 77 registered / fail 0（9 env skip 维持）；三档（①/②/④）各至少一次构建 exit 0 且 `fetched == staged == 1.24.0` + gates A/B/C；README.md / docs/MIGRATION.md **保持 0 版本字样**（F-2 决策，勿反向引入）。
7. **LOCK-G 用户裁定:** 全程零 git 写操作（`git diff` 只读可；stage/commit 禁）——提交由编排器负责；`rm -rf .gsd-build-tmp` 先于首次构建（Pitfall 2）。

## 逐字节不动清单（executor 黑名单）

THIRD-PARTY-NOTICES :8-:10 三旧行；build.mjs :321 regex / :346 / :363 / :453；pins.json `lines`+`tested`+`matrix.dsh`；package.json 除 :3 外全量；docs-consistency :156 regex / :152 闭集 / :161-:163；CHANGELOG :9 起全部历史条目；compat-matrix.yml dsh 轴六值与 `expect`；tests/run-gates.sh（:88/:94-:98 72×1 契约）；build/lib/check-pins.mjs；README.md、docs/MIGRATION.md。

**风险提示（executor 自纠点）:** F-3「逐文件 1 处/3 处」计数是最小替换面——version.test.mjs :53 随轴选择会额外需要联动（本文件 §5 已列），不要照抄「只改 :54」。

## Metadata

**Analog search scope:** 仓库 tracked 面（`git ls-files` 已验 10 路径全 tracked；`.build-cache` 为忽略面本地缓存）
**Files scanned:** 10 目标文件 + build/lib/check-pins.mjs + tests/run-gates.sh（F-4/F-7 契约引用）
**Pattern extraction date:** 2026-12-02
