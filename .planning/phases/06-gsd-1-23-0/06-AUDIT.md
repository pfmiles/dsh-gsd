# Phase 6 · Plan 01 — `BASE-01` / `BASE-02` 只读事实册（`06-AUDIT.md`）

> **本册只列事实与缺口，不下 PASS/FAIL 判定；判定属 `06-VERIFICATION.md`（D-03）。**
>
> **采集时 HEAD：** `46c7d9c`（全 `46c7d9cc99bff25ba074faf00e13452dc7c66d06`），分支 `main`，`.planning/` 之外工作树干净（见 A21）。
> 计划写于 `8ab9e01`、`06-PATTERNS.md` 复核于 `8ab9e01`；本册在 `46c7d9c` 上重跑，**所有值均为本波实跑所得，不是转述**（两者之间只落了 `866b417` 计划与 `46c7d9c` 状态两次 `.planning/` 提交，未触及 tracked 源；见 A21 的森林门）。
>
> **本波零构建：** §A′ 的命令清单里没有 `node build.mjs`、没有 `npm test`、没有 `npm run prepack`；`skills/ gsd-core/ hooks/ config/ scripts/` 在被审前后是同一棵树（`tests/build-smoke.test.mjs:65` 是本仓唯一会原地重建这四棵树的位点，本波未执行它）。
>
> **表格里的 `\|` 是 Markdown 转义**（否则单元格里的管道会截断表格）；**逐字可重跑的命令在 `## A′.` 的 `CMD` 行里**，编号 A1…A22 与下表一一对应。

---

## A. 已实测成立的事实

| 判据锚点 | 实测 | 命令 | 采集时 HEAD |
| --- | --- | --- | --- |
| A1 `gsd-core/VERSION` 内容 | `1.23.0`（文件末尾无换行，`cat` 输出与下一个提示符直接相连） | A′1 `cat gsd-core/VERSION` | `46c7d9c` |
| A2 引擎身份（gate A 的第二锚） | `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit 0 | A′2 `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `46c7d9c` |
| A3 `skills/` 数量（gate C 的计数源） | `72` | A′3 `ls skills/gsd-*/SKILL.md \| wc -l` | `46c7d9c` |
| A4 72 份 `SKILL.md` 的 adapter 注入标记 | 逐文件计数取并集后**只有一行 `1`**（即 72/72 各恰 1 个 `gsd:dsh-adapter begin`，0 例外） | A′4 `for f in skills/gsd-*/SKILL.md; do grep -c "gsd:dsh-adapter begin" "$f"; done \| sort -u` | `46c7d9c` |
| A5 `BASE-02` 主判据（version / line / `dshRc` / 精确门禁 / bridge / peer 六组对齐） | `pins: all consistent (line dsh022)`，exit 0 | A′5 `node build/lib/check-pins.mjs --offline` | `46c7d9c` |
| A6 `package.json.version` | `1.23.0-1.dsh022`（`package.json:3`） | A′6 `node -e "const p=require('./package.json');console.log(p.version);console.log(p.engines.dsh)"` | `46c7d9c` |
| A7 `pins.version` | `1.23.0-1.dsh022`（`build/assets/pins.json:3`）——与 A6 同值。**D-06:** rev 按 `(gsd-ver, 行)` 计数（`BUILD.md` § 版本方案 ⑤）⇒ `(1.23.0, 022)` 首发即 rev 1，故本 phase **不改版本号**；记录成 rev 3 或其它值即事实错误 | A′7 `cat build/assets/pins.json` | `46c7d9c` |
| A8 `engines.dsh` / `pins.lines.022.dshRc` / `pins.lines.022.dshRange` 三者 | 同为 `0.2.2-rc.5`（精确 pin，无区间） | A′6 + A′7（`package.json` 的 `engines.dsh` 与 `pins.json` 的三处 `022` 行值） | `46c7d9c` |
| A9 bridge 两 pin 与 peer 串 | `@deepseek-ai/dsh-hooks-claude-code` `0.2.2-rc.5` / `@deepseek-ai/dsh-hook-protocol` `0.2.2-rc.5` / peer `@deepseek-ai/dsh-skill-filesystem 0.2.2-rc.5`——三者与 A8 同值 | A′7 `cat build/assets/pins.json`（`lines.022.bridge` / `lines.022.peer`） | `46c7d9c` |
| A10 `THIRD-PARTY-NOTICES.md` 的 1.23.0 canonical 行 | `THIRD-PARTY-NOTICES.md:8`：`\| @opengsd/gsd-core \| 1.23.0 \| f86a165df902c5c5972d74cf1dabaf32d6e492dd \| sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g== \| MIT \| …/@opengsd/gsd-core \|` | A′8 `grep -n '1\.23\.0' THIRD-PARTY-NOTICES.md` | `46c7d9c` |
| A11 本地缓存 tarball 的双哈希 | `6,255,609 B`；SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`；SHA-512(base64) `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` | A′9 / A′10 `shasum -a 1` 与 `shasum -a 512 … \| awk '{print $1}' \| xxd -r -p \| base64` | `46c7d9c` |
| A12 A11 ↔ A10 的逐字节相等 | 两个哈希与 `THIRD-PARTY-NOTICES.md:8` 的 `dist.shasum` / `dist.integrity` **逐字节相等**（这是 ①② 档取证链的基线） | A′9 + A′10 + A′8 的值对照 | `46c7d9c` |
| A13 canonical registry 侧的同一对哈希 | `dist.shasum = 'f86a165df902c5c5972d74cf1dabaf32d6e492dd'` / `dist.integrity = 'sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g=='`，exit 0 ⇒ A10 的行与 canonical registry 一致 | A′11 `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` | `46c7d9c` |
| A14 本机默认 registry（④ 档取件源的现实） | `https://registry.npmmirror.com`（镜像）⇒ `build.mjs` 的 `npm pack` 不传 `--registry`，④ 档若只写 exit 0 证明不了 canonical 字节；④ 档证据必须做双哈希对照（Pitfall 3） | A′12 `npm config get registry` | `46c7d9c` |
| A15 gates A/B/C（**单独跑**，`GSD_STAGING_ROOT` 为伪造串） | `gates: all passed (A/B/C)`，exit 0——**空心绿**，见 `## A″.` | A′13 `GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/nonexistent-staging-dir-probe bash tests/run-gates.sh` | `46c7d9c` |
| A16 两个纯静态套件（`docs-consistency` 16 条 + `compat-matrix` 9 条） | `ℹ tests 25` / `ℹ pass 25` / `ℹ fail 0` / `ℹ skipped 0`，exit 0（`duration_ms 198.95`）⇒ tree 未被改写 | A′14 `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` | `46c7d9c` |
| A17 套件活体注册数（⑯ 的真值） | `58`（各文件 `^test\(` 行数求和）；`BUILD.md:16` 写的「预期 58」与之一致 | A′15 `grep -hcE "^test\(" tests/*.test.mjs \| paste -sd+ - \| bc` | `46c7d9c` |
| A18 D-07 的机器面缺口 | `.github/workflows/compat-matrix.yml` 全文 65 行，`回归` / `regression` **零命中**（`grep` exit 1）⇒「回归档」字样在 workflow 里根本不存在；`BUILD.md:201` 是**全仓唯一**讲矩阵轴语义的句子，逐字为：`- **matrix 轴语义**：dsh 轴 = 当前行（0.2.2-rc.1）+ 前一行（0.2.1-rc.5，负向格）；gsd 轴 = \`1.20.1\` / \`1.19.0\`（…THIRD-PARTY-NOTICES.md 双行 canonical，02-02 起）…` ⇒ 三项全旧（真值：`pins.matrix.dsh` = `0.2.2-rc.5` / `0.2.1-rc.5`，`pins.matrix.gsd` = `1.23.0` / `1.20.1`，见 A7） | A′16 + A′17 | `46c7d9c` |
| A19 README / CHANGELOG 的 `1.20.1-2.dsh022` 捕获面（F-07 三处联动） | `README.md:43` 与 `:150` 的回滚示例指向 `dsh-gsd@1.20.1-2.dsh022`；`README.md:84`（zh）/ `:191`（en）散文把它当作「引入 pin-per-rc 与行级探针」的历史版本；`CHANGELOG.md:29` 有 `## [1.20.1-2.dsh022] - 2026-11-27` 条目（`CHANGELOG.md:27` 另有版本串迁移行）。**本树实测 CHANGELOG 条目在 `:29`（`06-PATTERNS.md` F-07 记的是 `:36`）；本册以实测为准** | A′18 + A′19 | `46c7d9c` |
| A20 ② 档与 WR-01 的代码位点（在位≠已执行） | `tests/build-smoke.test.mjs:27` 的 `GSD_VERSION` 取自 `pins.matrix.gsd[0]`（= `1.23.0`）；`:65` 是 `execFileSync('node', ['build.mjs'], …)` 的唯一原地构建；`:227` 是 WR-01 负向用例；`:240` 断言失败文案含 `checksum mismatch`。本波**只读代码，未执行该文件** | A′20 `grep -n "matrix.gsd\|execFileSync('node'\|checksum mismatch\|WR-01" tests/build-smoke.test.mjs` | `46c7d9c` |
| A21 森林门（审计没碰任何 tracked 源） | `git status --porcelain -- . ':!.planning'` 输出为空 | A′21 `git status --porcelain -- . ':!.planning'` | `46c7d9c` |
| A22 判据引用到的源文件全部 tracked | 7 个显式路径全部返回（`git ls-files` 7 行）；全部 tracked `.mjs` 14 行，**含仓库根的构建入口**（`grep -x` 命中）。`skills/ gsd-core/ hooks/ config/ scripts/` 全在 `.gitignore:5-9` 内，本册一次都没把它们当 analog | A′22（两条） | `46c7d9c` |

**D-05 的机器面事实（版本串不带宿主 rc）：** 版本串 `1.23.0-1.dsh022` 只含 `<gsd-ver>-<rev>.dsh<line>`；rc 由三处承载——`engines.dsh` 精确 `0.2.2-rc.5`（A8，随包发出、安装期 fail-closed）、`pins.lines.022.dshRc` `0.2.2-rc.5`（A8，发布期真值）、`rev` 单调递增（A7，D-06 定 rev 1）。`check-pins --offline` 绿（A5）说明这三处与 `package.json` 未漂移。

---

## A′. 命令清单

> 每条以 `CMD ` 开头、逐字可重跑；`#` 后是 A 表锚点编号。**全部只读**，不含构建、不含全量套件。

CMD cat gsd-core/VERSION    # A1
CMD node gsd-core/bin/gsd-tools.cjs runtime-identity --raw    # A2
CMD ls skills/gsd-*/SKILL.md | wc -l    # A3
CMD for f in skills/gsd-*/SKILL.md; do grep -c "gsd:dsh-adapter begin" "$f"; done | sort -u    # A4
CMD node build/lib/check-pins.mjs --offline    # A5
CMD node -e "const p=require('./package.json');console.log('version='+p.version);console.log('engines.dsh='+p.engines.dsh)"    # A6, A8
CMD cat build/assets/pins.json    # A7, A8, A9
CMD grep -n '1\.23\.0' THIRD-PARTY-NOTICES.md    # A10
CMD shasum -a 1 .build-cache/opengsd-gsd-core-1.23.0.tgz    # A11, A12
CMD shasum -a 512 .build-cache/opengsd-gsd-core-1.23.0.tgz | awk '{print $1}' | xxd -r -p | base64    # A11, A12
CMD npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/    # A13
CMD npm config get registry    # A14
CMD GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/nonexistent-staging-dir-probe bash tests/run-gates.sh    # A15（空心绿，见 A″）
CMD node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs    # A16
CMD grep -hcE "^test\(" tests/*.test.mjs | paste -sd+ - | bc    # A17
CMD grep -n "回归\|regression" .github/workflows/compat-matrix.yml    # A18（零命中，exit 1）
CMD sed -n '201p' BUILD.md    # A18
CMD grep -n "dsh-gsd@" README.md    # A19
CMD grep -n "1\.20\.1-2\.dsh022" README.md CHANGELOG.md    # A19
CMD grep -n "matrix.gsd\|execFileSync('node'\|checksum mismatch\|WR-01" tests/build-smoke.test.mjs    # A20
CMD git status --porcelain -- . ':!.planning'    # A21
CMD git ls-files -- BUILD.md README.md CHANGELOG.md .github/workflows/compat-matrix.yml tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs build/lib/check-pins.mjs    # A22（7 行，全 tracked）
CMD git ls-files -- "*.mjs"    # A22（14 行，含仓库根的构建入口；输出里有它，命令行里不写它——本波零构建，命令清单里不出现该文件名）

**辅助只读命令**（同样可重跑，用于 A18/A19 的行级取证）：`CMD sed -n '16p;160p;179p;195,196p' BUILD.md`（`BUILD.md:16` 活体计数、`:160` 的「1.20.1 快照形态：status: degraded」、`:179` 的 `>=0.2.2-rc.1 <0.3.0-0`、`:195-196` 语义倒置的升级/回滚示例）、`CMD grep -n "^## \[1.20.1-2.dsh022\]" CHANGELOG.md`（→ `:29`）、`CMD git check-ignore -v .build-cache/opengsd-gsd-core-1.23.0.tgz`（→ `.gitignore:9`）。

---

## A″. 空心绿警示

`GSD_VERSION=1.23.0 GSD_STAGING_ROOT=<伪造串> bash tests/run-gates.sh` 得到的 `gates: all passed (A/B/C)`（A15）是**空心绿**：单独跑时 `GSD_STAGING_ROOT` 是任意串，`tests/run-gates.sh:48-56` 的 gate B1（staging 根残留扫描）拿一个不存在的字符串去 grep 产物树，必然干净 ⇒ **B1 空转**。gate A（双锚）与 gate C（72×1）在单独跑时是真跑的，gate B2（homedir）与 B3（`/Users|home/<name>/` 字面）也是；但 gate B1 这一格没有承保。

因此：

- 它**只能作审计预检**，用作「当前产物树大致在位」的快速体检；
- 它**不得**进 `06-SUMMARY.md` 的证据表；
- 它**不是** `BASE-01` 的 gate 证据。`BASE-01` 的 gate 证据只能来自 `build.mjs` 在 staging 清理前用真 `GSD_STAGING_ROOT` 内嵌 spawn 的那次（`build.mjs:439` 传 `GSD_STAGING_ROOT: STAGING`），即 06-02 Task 2/3 的构建 stdout 里的 `gates: all passed (A/B/C)` 行。

| 记录项 | 实测 | 命令 | 采集时 HEAD |
| --- | --- | --- | --- |
| gates A/B/C（单独跑） | `all passed (A/B/C)`、exit 0、**B1 空转** | A′13 | `46c7d9c` — **HOLLOW-GREEN**（本行不是 `BASE-01` 的 gate 证据；gate 证据归 06-02 的构建 stdout） |

---

## B. 缺口清单

> 四类，按 `06-RESEARCH.md` §Summary 的划分。每条都写成**可执行动作**（跑哪条命令 / 改哪一行文本），没有一条只写「需要验证」。归属计划只写 `06-02` / `06-03`（本 phase 的波 2/3）。

| 缺口 | 子项 | 波 2/3 要执行的动作 | 归属计划 |
| --- | --- | --- | --- |
| ② 档（`.build-cache`）的**直接**运行证据不存在：本波零构建，`tests/build-smoke.test.mjs:65` 的那次原地构建也未执行（它是全量套件的一部分，归 06-03） | `BASE-01-a` | 跑 `node build.mjs`（无 env，取源落 `.build-cache`），证据行必须含该档专属的 stdout 标记 `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` + `gates: all passed (A/B/C)` + `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees … (72 total)`，并把 A11 的双哈希抄进证据行（`PROJECT.md:66`：exit code 不作判据） | 06-02 Task 2 |
| ① 档（`GSD_TARBALL`）本轮从未跑过：D-02 点名三档，但没有任何一次带档名与校验和的记录 | `BASE-01-b` | 跑 `GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs`，证据行必须是 ① 档专属标记 `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`（与 ② 档的标记**不同字**，不能相互顶替）+ `build: fetched via GSD_TARBALL; unpacking with system tar` + `gates: all passed (A/B/C)` | 06-02 Task 2 |
| ④ 档（在线 `npm pack`）本轮从未跑过；且本机默认 registry 是镜像（A14）⇒ 只写 exit 0 证明不了 canonical 字节 | `BASE-01-c` | ① `mv .build-cache/opengsd-gsd-core-1.23.0.tgz /tmp/…` → ② `npm_config_registry=https://registry.npmjs.org/ node build.mjs`（缓存已挪走，`fetchEngine()` 才会落到 ④；`build.mjs:282` 的 `existsSync(cacheTgz)` 早于 `:286` 的 `pkgDirEnv`，所以「设一个不存在的 `GSD_PACKAGE_DIR`」无效）→ ③ `shasum -a 1` + `shasum -a 512 … \| base64` 对照 A12/A13 双哈希 → ④ **必须移回**并复核 SHA-1 仍是 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`（Pitfall 2：缓存缺失会让 ② 档与 `build-smoke` 一起降级） | 06-02 Task 3 |
| 构建**内嵌** gates 的证据不存在：A15 是空心绿（B1 空转），不能当 `BASE-01-e` 的证据 | `BASE-01-e` | 不单独跑 `tests/run-gates.sh` 取证据；证据取 06-02 Task 2/3 那几次 `node build.mjs` 的 stdout 里的 `gates: all passed (A/B/C)` 行（真 `GSD_STAGING_ROOT`，B1 真跑） | 06-02 Task 2 / Task 3 |
| WR-01 负向（② 档篡改必须 fail-closed `exit 2` + `checksum mismatch`）本轮未执行：用例在位（A20，`tests/build-smoke.test.mjs:227`）但未跑 | `BASE-01-d` | 只由全量套件提供证据：`node --test --test-concurrency=1 tests/*.test.mjs` 里 `build-smoke` 的第 2 条必须出现 `✔ WR-01 负向：… fail-closed exit 2`（断言文案含 `checksum mismatch`，`tests/build-smoke.test.mjs:240`）。不要单独手跑篡改实验（会额外写 `.build-cache/`，与 Pitfall 2 的缓存完整性冲突） | 06-03 Task 1 |
| 全量套件证据不存在：本波只跑了 25 条纯静态（A16）；`build-smoke` 2 条（含真实构建）与 `uat-harness` 7 条（本地恒 skip）都没跑，`BASE-02` 的「全量测试全绿」因此无证 | `BASE-02-e` | 跑 `node --test --test-concurrency=1 tests/*.test.mjs`，记录**实测**的 `ℹ tests 58` / `ℹ pass 50` / `ℹ skip 8` / `ℹ fail 0`（`06-RESEARCH.md` 的 A2 是推算值，必须以实测替换；若 skip 数不同，连带核 `BUILD.md:16` 括号里的「50 pass / 8 skip，CI 含宿主包 52 pass / 7 skip」算术——52+7=59≠58） | 06-03 Task 1 |
| D-07 的交付物**完全缺失**（本 phase 唯一真正的编辑工作）：workflow 里零「回归档」字样（A18），`BUILD.md:201` 的三项轴值全旧（A18）且与 `pins.matrix` 矛盾 | `BASE-02-d` | ① `.github/workflows/compat-matrix.yml`：在 `matrix:`（`:18`）**之上**插入 6 空格缩进的 `#` 注释块，写明 gsd 轴第二格 = 构建管线回归档、不是支持声明（**不得**落在 `:34/:35`、`:37/:38`、`:61/:62`、`:64/:65` 这四对 `if:`/`run:` 缝隙里，且注释文本里不得出现 `scripts/pins.json` / `scripts/check-pins` / `scripts/compat-probe` / `add "$PWD"` 四个字面——`06-PATTERNS.md` F-03/F-04）；② `BUILD.md:201` **整行改写**为当前轴 + 「回归档 / 不是支持声明」两句同现，值用「当前引擎 / 上一版引擎」+ 指针句（真源指 `build/assets/pins.json` 的 `matrix`），改写后**不得**引入第二个「预期 N」或 `N/N` 自配对（⑯ 双计数，`06-PATTERNS.md` F-02）；③ 改完先跑 A′14 的 25 条再往下 | 06-02 Task 1 |
| SC4（非 `BASE-01/02` 子项，但属本 phase 的 ROADMAP success criteria 第 4 条）：重装 gsdtest 与 `row-probe` 两行可加载本轮未做 | —（SC4） | `node build.mjs` 之后 `dsh plugin --profile gsdtest add --force "file:$PWD"`，再取三条证据：`node -p "require('<profile>/node_modules/dsh-gsd/gsd-core/VERSION').trim()"`（`1.23.0`）、该快照内 `gsd-tools.cjs runtime-identity --raw`、`DSH_INSTALL_DIR=<全局 dsh> node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5`（两行均 load）。**顺序不可颠倒**：`file:` 是打包冻结快照，产物树先成立才装得进正确字节 | 06-03 Task 2 |
| **不是缺口**（显式裁定，防波 2/3 顺手越界）：`BUILD.md` 的 7 处陈旧行（`:160` / `:179` / `:195-196` / `:142-147` §⑦ 表 / `:23` / `:137` / `:140`）与 `README.md:43`/`:150` 的回滚死链（连动 `:84`/`:191` 与 `CHANGELOG.md:29`） | —（backlog） | **判 backlog，不在本 phase 动手**（依据 D-04：只有使 `BASE-01/02` 判据变红的问题在本 phase 修；这些是事实准确性/陈旧陈述，与版本串对齐无因果）。写进 `06-SUMMARY.md` 的 Deferred | —（06-03 Task 3 落账） |

---

## C. 裁决与承保边界

**① `③ GSD_PACKAGE_DIR` 不计作缺口。** `BASE-01` 原文只点名三档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`），`GSD_PACKAGE_DIR` 不在其中。按 D-02 只做**代码路径审阅**：`build.mjs:286-293` 的条件是「必须同时存在 `bin/install.js` 与 `package.json`」，否则**不 return、落下一档**（`build.mjs:294` 之后直接进 ④ 的 `npm pack` 分支）。因此它在取源链上是「可选快捷档 + 条件不满足即降级」，没有需要举证的判据面。**本条不得被 06-04 读成 `BASE-01` 的未覆盖子项。**

**② 「像缺口但不是」的四项**（每项一句「为什么不是缺口」+ 仓内行号）：

| 项 | 为什么不是缺口 | 引用 |
| --- | --- | --- |
| `③ GSD_PACKAGE_DIR` 无运行证据 | 不在 `BASE-01` 原文；D-02 只要求代码审阅，且它是「条件不满足即降级」的可选档 | `build.mjs:286-293` |
| `①`/`④` 档无自动化用例 | 本仓对该判据的**既定承保方式**就是「一次性命令 + 证据文件」（D-02/D-03）；新增用例会让 `tests/*.test.mjs` 顶层注册数 58→59，连带 `BUILD.md:16` 的两处活体计数（⑯） | `tests/docs-consistency.test.mjs:505-549`；A17 |
| `NOTICES ↔ registry` 无自动化 | 需要网络；离线侧已被「build 期 tarball ↔ NOTICES 双哈希」这条 fail-closed 门替代，registry 侧相等只能靠一次性 `npm view` | `build.mjs:241-261`（`cells[3]`=shasum、`cells[4]`=integrity，`:250-252`）；A13 |
| D-07 注释无测试守卫 | 语义正确性无法由断言表达（断言只能查字符串存在，查不出「读者是否理解为非支持声明」）；其承保方式是被 `06-VALIDATION.md:66` 的 Manual-Only 行登记 | `06-VALIDATION.md:66`；`06-PATTERNS.md` F-06 |

**③ `README.md` 本 phase 零改动。** 回滚示例死链（`README.md:43` / `:150`，指向 registry 上**从未发布**的 `1.20.1-2.dsh022`）与 D-05 的「插件版本 → DSH 精确版本」兼容表**均判 backlog**：前者属事实准确性而非 `BASE-02` 的「版本对齐」，且 `06-PATTERNS.md` F-07 实测它是**三处联动**——`README.md:43`/`:150`（示例）、`README.md:84`/`:191`（散文：说 `1.20.1-2.dsh022` 引入了 pin-per-rc 与行级探针）、`CHANGELOG.md:29`（`## [1.20.1-2.dsh022] - 2026-11-27` 条目，有文档、未发布）——只改示例会制造「示例指向 `-1`、正文说 `-2` 引入了 pin-per-rc」的新矛盾；后者被 `06-PATTERNS.md` S-4 的「单点真值 + 指针式说明」反对（在文档里抄第二份版本表正是 `BUILD.md:201` 烂掉三项的同一个病根）。**`README.md` 在本 phase 零改动**，此裁定支持 D-04 的修复边界。

**④ `tests/*.test.mjs` 本 phase 零新增。** 给 D-07 加守卫会把套件注册数 58→59（A17），连带 `BUILD.md:16` 的两处活体计数（「预期 58」与 `58/58` 自配对，`tests/docs-consistency.test.mjs:505-549` 各要求**恰 1 处**）与 `CHANGELOG` 措辞；而 `BASE-01/02` 原文不含「文档守卫覆盖率」。D-07 的语义正确性由 `06-VALIDATION.md:66` 的 Manual-Only 行承保。**`tests/*.test.mjs` 在本 phase 零新增**，D-07 的语义可读性由人工复核行承担。

**D-04 的三条边界（本册据此裁定上面每一条「不修」）：**（i）只有使 `BASE-01/02` 判据变红的问题在 Phase 6 修；（ii）陈旧文档句、状态文件自相矛盾、与基线无关的测试缺口 → `06-SUMMARY.md` 的 deferred/backlog；（iii）不认领既有改动的语义（注入块的 50/65/75 三级与 `read_context_budget` 文案归 Phase 8 的 CTX-04/CTX-06）。

**⑥ 一处口径修正（本波实测 vs 上游文档）：** `06-PATTERNS.md` F-07 记 `CHANGELOG.md:36` 为 `1.20.1-2.dsh022` 条目，本树实测为 `CHANGELOG.md:29`（A19）。后续波引用行号时以本册实测为准。

---

## D. 判据映射

> **判据原文逐字回指** `.planning/REQUIREMENTS.md:14`（`BASE-01`）与 `:15`（`BASE-02`）；子项编号沿用 `06-RESEARCH.md` §Validation Architecture 的「Phase Requirements → Test Map」，**编号不得改**——`06-VALIDATION.md` 与 `06-VERIFICATION.md` 都按这套编号引用。
>
> **状态词表（只允许这三个值，闭集）：** `已满足`（本波实测成立，或由纯静态套件证明）、`缺口`（本波无法证明、需波 2/3 取证）、`需人工复核`（机器无法判定）。**本波 12 行没有一行落 `需人工复核`**：唯一的机器不可判定项是 D-07 的「回归档」语义可读性（`06-VALIDATION.md:66` 的 Manual-Only 行），它在 `## B.`/`## E.` 里以 `06-02 Task 1` 交付物 + `06-04` 的人工复核行承保，因此不占用 `BASE-02-d` 的状态格——`BASE-02-d` 之所以是 `缺口`，是因为**文本尚未落地**（可机器证：A18 的 grep 零命中），不是因为语义需要人读。
>
> **判定词（`PASS` / `FAIL` / `OK` / `NG`）在本册零出现**：判定属 `06-VERIFICATION.md`（D-03）。

| 子项 | 判据（回指要求原文的哪半句） | 当前状态 | 依据（节号/行号/命令） |
| --- | --- | --- | --- |
| BASE-01-a | `REQUIREMENTS.md:14`「三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0」中的 **`.build-cache` 档**，且该档走 `checkTarballIntegrity` 的完整性校验 | 缺口 | 字节面已实测对得上（A11/A12）；缺的是「跑一次」的三行 stdout（`build: .build-cache integrity verified …` / `gates: all passed (A/B/C)` / `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees … (72 total)`）与 exit code。② 档分支位点 `build.mjs:281-284`；动作见 `## B.` 第 1 行 → `06-02 Task 2` |
| BASE-01-b | 同上半句中的 **`GSD_TARBALL` 档**（显式档，D-02 的 ①） | 缺口 | 本轮从未跑过（本波零构建）；tarball 与 NOTICES 的字节一致性已由 A10/A11/A12 实测成立，缺的是 ① 档专属标记行 `build: GSD_TARBALL integrity verified …`（与 ② 档标记**不同字**，不能互相顶替）。位点 `build.mjs:278-280`；动作见 `## B.` 第 2 行 → `06-02 Task 2` |
| BASE-01-c | 同上半句中的**在线 `npm pack` 档**（D-02 的 ④），判据实质是「取到 canonical 字节」而不是「取到了某个包」 | 缺口 | 本机默认 registry 是镜像（A14），`build.mjs:297` 的 `npm pack` 不传 `--registry` ⇒ 证据必须是双哈希对照 A12/A13。缓存命中即止（`build.mjs:282` 早于 `:286`），必须临时挪走缓存才能落到 ④。动作见 `## B.` 第 3 行 → `06-02 Task 3` |
| BASE-01-d | `REQUIREMENTS.md:14` 的「exit 0」在**负向面**的对偶：② 档被篡改时必须 fail-closed `exit 2` 且失败文案含 `checksum mismatch`（D-02 明文把 WR-01 计入 ② 档证据） | 缺口 | 用例在位但本轮未执行：`tests/build-smoke.test.mjs:227`（WR-01），断言在 `:240`；`build.mjs:241-261` 是共用校验入口。动作见 `## B.` 第 5 行 → `06-03 Task 1`（只由全量套件提供证据） |
| BASE-01-e | `REQUIREMENTS.md:14`「双 gate A/B/C 通过」 | 缺口 | A15 是**空心绿**（单独跑时 gate B1 空转，见 `## A″.`），不得用作本子项证据；真证据是 `build.mjs:439` 以真 `GSD_STAGING_ROOT` 内嵌 spawn 的那次 stdout 的 `gates: all passed (A/B/C)`。动作见 `## B.` 第 4 行 → `06-02 Task 2`（① 与 ② 两次构建各产一行） |
| BASE-01-f | `REQUIREMENTS.md:14`「（skills 仍 72 个）」+ `ROADMAP.md:32` 的「注入 72 份 adapter（技能数不变）」 | 已满足 | A3（`ls skills/gsd-*/SKILL.md` = 72）+ A4（逐文件计数取并集后只有 `1`）；与 `tests/run-gates.sh:83-98` 的 gate C 逐字同判（72 且各恰 1 个 `gsd:dsh-adapter begin`）。命令 A′3 / A′4 |
| BASE-01-g | `REQUIREMENTS.md:14`「`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`）」，`ROADMAP.md:33` 追加「与 registry 一致」 | 已满足 | A10（`THIRD-PARTY-NOTICES.md:8` 的双哈希）+ A13（canonical registry 的 `npm view` 返回同两值，exit 0）+ A12（本地 tarball 字节与 A10 逐字节相等）。命令 A′8 / A′11 / A′9 / A′10 |
| BASE-02-a | `REQUIREMENTS.md:15`「插件版本升到 `1.23.0-<rev>.dsh022`」——即 `package.json.version` == `pins.version` 且形如 `<gsd>-<rev>.dsh<line>` | 已满足 | A6 == A7 == `1.23.0-1.dsh022`；A5 的 `check-pins --offline` 对版本文法（`build/lib/check-pins.mjs:27-32` 的 `parseVersion`）与两处等值（`:100-105`）在 exit 0 下通过。**D-06:** `(1.23.0, 022)` 首发即 rev 1 ⇒ 本 phase 不改版本号（见 A7 的注） |
| BASE-02-b | `REQUIREMENTS.md:15`「`pins.json`（… `dshRc` …）同步」+ pin-per-rc 的**精确**门禁（`engines.dsh` 无区间） | 已满足 | A8：`engines.dsh` = `pins.lines.022.dshRange` = `pins.lines.022.dshRc` = `0.2.2-rc.5`（三者同值）；精确门禁断言在 `build/lib/check-pins.mjs:149-154`，随 A5 一起通过 |
| BASE-02-c | `REQUIREMENTS.md:15`「`pins.json`（… bridge / peer）同步」 | 已满足 | A9：bridge 两包 pin 与 peer 串全部 `0.2.2-rc.5`，与 A8 同值；bridge 断言 `build/lib/check-pins.mjs:156-176`、peer 断言 `:178-186`，随 A5 一起通过 |
| BASE-02-d | `REQUIREMENTS.md:15`「与本仓库单测、README、CHANGELOG 同步」中的**文档同步**面（`ROADMAP.md:34`「`pins.json` / `package.json` / README / CHANGELOG 版本对齐」） | 缺口 | 机器面已绿：A16 的 `docs-consistency` 16 条全过（版本串、窗口串、示例文法、CHANGELOG 首条目 == `package.json.version`）。**但** A18 实测 `BUILD.md:201` 的矩阵轴三项值全旧（`0.2.2-rc.1` / `1.19.0`）且与 `pins.matrix`（`0.2.2-rc.5` / `1.23.0` + `1.20.1`）矛盾，D-07 要求的「回归档 / 不是支持声明」两句在 workflow 与 `BUILD.md` **零命中** ⇒ 文本尚未落地。动作见 `## B.` 第 7 行 → `06-02 Task 1`；落地后本行转 `已满足`，其语义可读性另由 `06-VALIDATION.md:66` 的人工复核行承担 |
| BASE-02-e | `REQUIREMENTS.md:15`「本仓库单测…同步；`check-pins --offline` 全绿」中的**全量单测**面（`ROADMAP.md:34`「全量测试（52+）全绿」） | 缺口 | 本波只跑了 25 条纯静态（A16）；A17 实测顶层注册数 58，其中 `build-smoke` 2 条（含唯一一次原地构建）与 `uat-harness` 7 条（本地恒 skip）未执行 ⇒ 58 条的实测形态（pass / skip / fail 三个实数）不存在。动作见 `## B.` 第 6 行 → `06-03 Task 1` |

**12 行落位汇总：** `已满足` **5** 行（`BASE-01-f` / `BASE-01-g` / `BASE-02-a` / `BASE-02-b` / `BASE-02-c`）、`缺口` **7** 行（`BASE-01-a` / `BASE-01-b` / `BASE-01-c` / `BASE-01-d` / `BASE-01-e` / `BASE-02-d` / `BASE-02-e`）、`需人工复核` **0** 行（理由见本节开头的引言）——5 + 7 + 0 = 12，无一行留空、无一行被合并吞掉。

---

## E. 待办映射

> **每行只写「跑什么就够，不要多跑」。** D-01 的反面同样成立：不为了让报告好看而重跑已经成立的门（`## D.` 的 7 行 `已满足` 就此冻结，波 2/3 不再复跑它们的取证命令，除非有改动触及）。

| 缺口（`## B.` 的行） | 归属计划 / 任务 | 跑什么就够，不要多跑 |
| --- | --- | --- |
| ② 档运行证据（`BASE-01-a`） | `06-02 Task 2` | 一次 `node build.mjs`（无 env）。只取三行 stdout + exit code + A11 的双哈希，**不要**为它顺手跑全量套件（`build-smoke` 会在 06-03 再构建一次，那是为了 WR-01 与全量实数，不是重复取证） |
| ① 档运行证据（`BASE-01-b`） | `06-02 Task 2` | 一次 `GSD_TARBALL=… node build.mjs`。**不要**因为「两个离线档看起来一样」而省略——`build.mjs:278-284` 两个分支的 stdout 标记行不同字，判据原文点名两档 |
| ④ 档运行证据（`BASE-01-c`） | `06-02 Task 3` | `mv` 缓存 → 一次 `npm_config_registry=https://registry.npmjs.org/ node build.mjs` → 双哈希对照 → **立即移回归位并复核 SHA-1**。**不要**改用「`GSD_PACKAGE_DIR` 指到不存在的目录」来逼 ④（`build.mjs:282` 的 ② 档先命中，无效）；**不要**在 ④ 窗口内跑任何会碰 `.build-cache/` 的东西（`tests/build-smoke.test.mjs:227` 的 WR-01 会写篡改件，Pitfall 2） |
| 构建内嵌 gates 证据（`BASE-01-e`） | `06-02 Task 2`（① 与 ② 各产一行） / `Task 3`（④ 也有一行） | 只从构建 stdout 里抄 `gates: all passed (A/B/C)`；**不要**再单独跑一次 `tests/run-gates.sh` 充当证据（那是 A15 的空心绿，gate B1 空转） |
| WR-01 负向（`BASE-01-d`） | `06-03 Task 1` | 只由 `node --test --test-concurrency=1 tests/*.test.mjs` 的 `build-smoke` 第 2 条提供；**不要**手写篡改实验（会额外写 `.build-cache/`） |
| 全量套件实数（`BASE-02-e`） | `06-03 Task 1` | 一次全量，记录**实测**的 tests / pass / skip / fail 四个数（`06-RESEARCH.md` 的 A2 是推算；若 skip 数不同则连带核 `BUILD.md:16` 括号算术）。**不要**为了凑「52+」去增删用例 |
| D-07 两处文本（`BASE-02-d`） | `06-02 Task 1`（tracer 切片） | 只改 `.github/workflows/compat-matrix.yml` 的注释块（插在 `matrix:` 之上，避开 `:34/:35`、`:37/:38`、`:61/:62`、`:64/:65` 四对 `if:`/`run:` 缝隙）与 `BUILD.md:201` 一整行；改完**只**跑 `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs`（25 条、秒级）。**不要**新增 `tests/*.test.mjs` 用例（F-06：58→59 会连带 ⑯ 的两处活体计数） |
| SC4 重装与 `row-probe` | `06-03 Task 2` | 产物树先成立再 `dsh plugin --profile gsdtest add --force "file:$PWD"`，然后只取三条证据（快照 `VERSION`、快照内 `runtime-identity --raw`、`row-probe` 两行）。**不要**为此重启 3091 实例（运行期结论归 Phase 9） |
| **判 backlog，不在本 phase 动手**：`BUILD.md` 的 7 处陈旧行（`:160` / `:179` / `:195-196` / `:142-147` §⑦ 表 / `:23` / `:137` / `:140`）与 README 回滚死链（`README.md:43`/`:150` 连动 `:84`/`:191` 与 `CHANGELOG.md:29`） | `06-03 Task 3` 落账（写进 `06-SUMMARY.md` 的 Deferred） | 一处都不改。依据 **D-04**：只有使 `BASE-01/02` 判据变红的问题在 Phase 6 修；这些是事实准确性与陈旧陈述，与版本串对齐无因果。**`README.md` 本 phase 零改动**、**`tests/*.test.mjs` 本 phase 零新增**——这两条是 `## C.` 已写死的承保边界，在 `## E.` 再确认一次，波 2/3 不得越界 |

**`## E.` 的另一半（D-01 的反面）：** `## D.` 的 7 行 `已满足` 不再取证。`BASE-01-f` 的 72×1 若在波 2 的构建后仍需复核，只跑 A′3 / A′4 两条只读命令即可（毫秒级），**不要**把「复核」扩写成第三次构建。