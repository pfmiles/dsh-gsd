# dsh-gsd 自动追平 GSD Core 升级指南（GSD-AUTO-UPGRADE-GUIDE）

> **读者**:无人值守的自动化升级任务(定时监控 `@opengsd/gsd-core` 版本,发现新版后按本指南端到端执行直至插件发布成功并归档)。也适用于人工督战的升级轮。
> **范围**:仅覆盖「引擎版本追平 + 发布上市」——即 v2.2 里程碑中 Phase 13(追平)与 Phase 15(发布)的成套经验。**不包含**版本串文法改造(Phase 14 的 `<gsd-ver>-<rev>` 新方案是一次性改造,已落地,本指南把它当作既成事实直接沿用)、宿主(DSH)大版本抬升、新能力开发。
> **先例基线**:本指南的全部判据来自三轮实战(1.20.1→1.23.0、1.23.0→1.24.0、1.24.0→1.25.0)与其沉淀的 [GSD-UPGRADE-PLAYBOOK.md](GSD-UPGRADE-PLAYBOOK.md)。PLAYBOOK §3(阶段 A/B/C)是机器判据来源,本指南是端到端 SOP + 无人值守裁决表。**冲突裁决:PLAYBOOK 第 1/2 节的铁律与裁定是禁止违反项、恒优先;本指南只决定无人值守时的流程与裁决方式,不新设任何放宽铁律的口子。**

---

## 0. 触发与目标判定

1. **查事实源**(canonical 唯一事实源是 npmjs 主站,不是执行机的镜像/私有源):
   ```bash
   npm view @opengsd/gsd-core dist-tags.latest --registry https://registry.npmjs.org/
   ```
2. 若 `latest ≤ build/assets/pins.json 的 matrix.gsd[0]` → 无事发生,退出。**比较必须按 semver 数值序**(`node -e "…semver.lte…"` 或 `sort -V`),勿按字典序——`'1.9.0' > '1.25.0'` 的字典序是反的。
3. **新目标版本串 = `<latest>-1`**(沿用 v2.2 新方案:`<gsd-ver>-<rev>`,rev 从 1 起;不再有 `.dsh<line>` 后缀)。示例:1.25.0 → 插件版 `1.25.0-1`。
4. 建立里程碑:**必须走 GSD 里程碑流程,不许跳过、不许手攒**。有人值守时用 `/gsd-new-milestone`(交互问答);无人值守定时任务由编排器按**同一个** gsd 引擎工作流内联驱动(自动应答问答、机器写入 PROJECT/REQUIREMENTS/ROADMAP/STATE 四件),后续 phase 一律经 gsd 工作流(讨论→计划→执行→review 循环,**review 循环协议见 §14**)而不是自由发挥。phase 结构固定为:
   - **Phase A 追齐**(≈v2.2 的 Phase 13;需求 = 差异清点 / canonical 锁定 / 全链锁步 三条)
   - **Phase B 发布**(≈v2.2 的 Phase 15;需求 = 发布前门 / 发布面 / 状态翻转归档)
   - 版本串、pins 结构、(g)-(k) 断言、`engines.dsh`、dshmarket、deprecate **全部不在本轮改动面**(见 §4)。

---

## 1. 执行环境自检(第 0 波,失败即停)

**路径与变量约定(硬规则:全文档绝对路径不得写死——元代机器的 home/用户/scratch 路径各异,一律用下列变量,执行器在各机器现场解析并自检)**:

```bash
# $REPO —— 仓库根:所有命令的 CWD 都是它,不再写 /任何用户的/ 前缀
REPO="$PWD"                     # 任务启动时 cd <repo 所在目录> 后取

# $GSDROOT —— 引擎 CLI(gsd-tools.cjs)所在根,三级解析、机器无关:
GSDROOT="${GSDROOT:-}"          # ① 若编排器已显式传入,用之
[ -d "${GSDROOT:-}/bin" ] \
 || GSDROOT="${DSH_PROFILE_DIR:+$DSH_PROFILE_DIR/node_modules/dsh-gsd/gsd-core}"   # ② DSH 会话内
[ -d "${GSDROOT:-}/bin" ] \
 || GSDROOT="$REPO/gsd-core"    # ③ 本仓 vendored 构建树(首次 build 后在场)
gsd_run() { node "$GSDROOT/bin/gsd-tools.cjs" "$@"; }
gsd_run runtime-identity         # 自检:能回出 @opengsd/gsd-core 即解析成功
#   冷克隆(尚无构建树)且无 DSH env 时:先按本指南 §3 完成一次
#   GSD_VERSION=<当前版> node build.mjs 让 ③ 就位,或显式 export GSDROOT=<插件安装根>。

# $REMOTE —— 远端仓库(项目常量,非路径)
REMOTE="https://github.com/pfmiles/dsh-gsd.git"

# $EVIDENCE_DIR —— 证据册根($TMPDIR 不可靠时以 mkdir -p 保证在场;名字可换,位置自主)
EVIDENCE_DIR="${EVIDENCE_DIR:-/tmp/gsdupg-evidence}"
mkdir -p "$EVIDENCE_DIR"
```

> 项目身份常量(非路径,与机器无关):GitHub owner `pfmiles`、npm owner `pf_miles1`、npm 包名 `dsh-gsd`、上游引擎 `@opengsd/gsd-core`。

无人值守任务是长命进程,环境失配是最常见的静默失败源。逐条自检:

| 项 | 判据 | 修复 |
|---|---|---|
| git 可用 | 仅 macOS:若 `/usr/bin/git` 报 Xcode license 错误(Xcode 安装/更新后必现),用 `export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"` 强制 CLT git。**Linux 服务器无此项,跳过** | 每个新 shell 都先按需 export PATH |
| `gsd_run` | 按上方三级解析定义;`gsd_run runtime-identity` 回出 `@opengsd/gsd-core` 才算数 | 解析失败按 ③ 先构建 / 显式 export GSDROOT |
| gh 身份 + scope | `gh auth status` 显示账号 pfmiles 且 token scope 含 `repo` **与 `workflow`**(缺 workflow 无法 push 任何 `.github/workflows/*` 变更,报 "refusing to allow an OAuth App to create or update workflow") | `gh auth refresh -s workflow -h github.com` → 需用户 device 授权一次(人工) |
| npm 身份 | `npm whoami --registry https://registry.npmjs.org/` 且在 `npm owner ls dsh-gsd --registry https://registry.npmjs.org/` 里 | `npm login --registry https://registry.npmjs.org/`(注意:执行机默认 registry 可能指向私有镜像——作者机器是 npmmirror;任何主站登录/发布都必须显式带 `--registry`) |
| Node | node 主版本 ≥ pins.node(当前 `>=24`) | 升级运行时 |

**网络纪律**(两条铁律,违者即错):
- canonical 事实一律 `--registry https://registry.npmjs.org/`。若执行机 npm 默认指向镜像(作者机器是 npmmirror)——**镜像只可作取件途径,永不作为事实源**;主站读写全程显式带 `--registry`。
- git 推送一律 `git -c credential.helper= -c credential.helper='!gh auth git-credential' -c http.version=HTTP/1.1 push "$REMOTE" …`,并配重试循环(最多 5 次、12s 间隔;github.com:443 抖动是已知常态,首推失败不代表有问题)。push 后单独 fetch 同步 tracking ref(`git fetch "$REMOTE" refs/heads/main:refs/remotes/origin/main`)。

**无头机认证(定时任务部署在 Linux 无 GUI 服务器时)**:
- 首选「**发布 token 注入**」——浏览器只在管理机用一次:`npm login` 后 `npm token create`(或官网 Access Tokens → Automation 型、最小化只授 dsh-gsd 读写);服务器侧 `echo '//registry.npmjs.org/:_authToken=npm_XXX' >> ~/.npmrc && chmod 600 ~/.npmrc` 或用 `NPM_TOKEN` env。此后 publish **不弹 2FA/OTP**。**执行机实测形态(1.26 轮)**:token 常以 `export NPMJS_TOKEN=…` 存于 `~/.bashrc`,非交互 shell 不会自动 source——发布波固定三段式:`source ~/.bashrc` → `npm whoami --registry https://registry.npmjs.org/`(须回 `pf_miles1`)→ `npm publish --registry https://registry.npmjs.org/`;任何 E401/E403/身份不符 → §7.4 HANDOFF 停驻,禁止自动重试密码,token 值永不入册。
- 备选 ①「**device-flow**」:`npm login --registry https://registry.npmjs.org/` 在无头服务器打印一个 `npmjs.com/auth/cli/…` 链接,任意设备浏览器打开完成授权即可,服务器 CLI 自动完成——会话 token 会过期,不适合全自动周期。
- 备选 ②「**legacy stdin**」:`npm login --auth-type=legacy …` 终端问答用户名/密码/邮箱 + TOTP(手机验证器,零浏览器);npm 对 legacy 登录在收紧,作兜底。
- **token 纪律**:token = 完全发布权,最小 scope、定期轮换、永不入 git;npm 已开始收紧可绕过 2FA 的 token 直接发布(gh.io/npm-gat-bypass2fa-deprecation)——发布轮每次遇 E401/E403 一律**停驻**,回退人工 OTP 通道,不自动重试密码。

---

## 2. 阶段 A — 差异清点与分类决策

唯一事实源 = canonical tarball 双解包 `diff -rq`。绝不先改任何实现文件。

1. scratch 解包(路径用 §1 的 `$EVIDENCE_DIR`,勿写死机器路径):
   ```bash
   cd "$EVIDENCE_DIR" && npm pack @opengsd/gsd-core@<OLD> --registry https://registry.npmjs.org/
   npm pack @opengsd/gsd-core@<NEW> --registry https://registry.npmjs.org/
   tar xzf opengsd-gsd-core-<OLD>.tgz; tar xzf opengsd-gsd-core-<NEW>.tgz
   diff -rq package_dir_old package_dir_new
   ```
2. 产出差异清单,**每行 tier 标注**:`实测` / `静态推断` / `未实测`。
3. 必有旋面(不可漏):
   - `skills/gsd-*` 数量变化(→ 后期 gate C/README/BUILD 计数旋转面)
   - **build.mjs 的点名镀层面**(`CONTEXT_BUDGET_SKILLS` 等指名 skill 清单、任何 build 期特化处理)——每个点名目标的「存在性 + 双 `---` frontmatter 完整性」必须在本轮 must-have 里显式验证,不得依赖构建日志事后发现(构建对缺失只 `console.error` 后 continue,是 fail-open;详见 §12)
   - `hooks/hooks.json` 字节 dif(→ 按 §12.3 逐 hook 三分类,而非只看字节)
   - `references/context-budget.md` 阈值字节(1.25 轮实测字节零差 = 承保证据)
   - 新 env / 新命令行形态 / 新宿主联动特性(env 面测法:`OLD`/`NEW` 两树 grep 各自 env 引用集取差集;1.25 轮全集仅 +`SHELL_TOOL_LIB`)
   - `bin/` 与 `workflows/` 变化面
4. **分类决策(两分支,逐类必落其一,永不静默)**:
   - **纯引擎升级直追平**:上游形态在 DSH 无需改动即可成立;
   - **DSH 方言等效·显式承保**:需要改写/不接线/惰性复制的面,必须附证据链 + 承保声明。经典先例:hooks 注册面零改动、新增 autopause 惰性复制不接线(承保 tier=未实测);context-budget 字节 identical;钩侧 ON_CRASH 静态推断判定。
   - 若命中「新宿主行为特性」且可验证:实测;不可测(缺真实宿主 face):显式承保并记入 Residual(推到最后处理,不 block 主线)。

---

## 3. 阶段 B — canonical 锁定与三档取证

**LOCK 顺序铁律:notices 先行**(build.mjs `checkTarballIntegrity` 按 `THIRD-PARTY-NOTICES.md` 行 fail-closed,无行即 exit 2,天然锁序)。

1. **registry 现场重查**(写入前纪律,不采信记忆值):
   ```bash
   npm view @opengsd/gsd-core@<NEW> dist.shasum dist.integrity --registry https://registry.npmjs.org/
   ```
   回执 tee 留证(证据件含命令行与非事实字段)。
2. **NOTICES 新行**:在 1.x 行区最顶部插入 byte-exact:
   `| @opengsd/gsd-core | <NEW> | <现场 dist.shasum> | sha512-<现场 integrity 去前缀> | MIT | https://registry.npmjs.org/@opengsd/gsd-core |`
   旧行与协议段逐字节不动(git diff 双证:新行恰 1、每个旧行——数量随已发布版本增长——全行字节各恰 1)。备注轴组行同步更新(新行=当前轴、上一行=轴第二值……)。
3. **缓存落位**:`npm pack @opengsd/gsd-core@<NEW> --registry https://registry.npmjs.org/` → node:crypto 双哈希(sha1+sha512-base64)两断言 == NOTICES 新行 → `mv` 至 `.build-cache/opengsd-gsd-core-<NEW>.tgz`。
4. **三档构建取证**(每档至少一次、全部 exit 0、stdout tee 留证):
   - ② `.build-cache` 命中:`GSD_VERSION=<NEW> node build.mjs`(env GSD_TARBALL/GSD_PACKAGE_DIR/GSD_BUILD_SOURCE 不得设);
   - ① 显式档:`GSD_VERSION=<NEW> GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-<NEW>.tgz node build.mjs`;
   - ④ 在线档:缓存移开 → 裸 `GSD_VERSION=<NEW> node build.mjs`(在线 `npm pack`)→ 无条件归位 → 复算缓存哈希不变;④ 残留 tgz 事后双哈希 == canonical(唯一字节判据)。**1.26 轮起(裁决 D-10):④ 档执行环境显式 `NPM_CONFIG_REGISTRY=https://registry.npmjs.org/`**——内嵌 `npm pack` 不带 `--registry` 会吃执行机默认私有镜像,镜像未同步新版是确定性阻塞;该 env 只定取件渠道、字节判据照旧,且 canonical 直取字节证据严格更强。
   - 每档 stdout 硬锚:成功行 `fetched @opengsd/gsd-core@<NEW>, copied N trees, rewrote paths in M files, injected notes into K skills (K total)` **且** `gates: all passed (A/B/C)`;计数若与清单预估漂移 → 停,对照差异清单定位,不硬凑。
   - 每档身份双锚:`cat gsd-core/VERSION` == `<NEW>` ∧ `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` == `{"packageName":"@opengsd/gsd-core","version":"<NEW>"}`。
   - ① 与 ② 的完整性标记行 tier token 不同字(`GSD_TARBALL integrity verified …` vs `.build-cache` 形态),证据不可互替。
5. **计数旋转例外前置**(v2.2 最大暗坑):`build.mjs` 内嵌执行 `tests/run-gates.sh` 并透传其 exit code,而 1.24→1.25 使 gate C 硬编码 72 在 73 树下恒 exit 2 → 三档构建全部失败。**规则:若阶段 A 发现 skills 计数变化,gate C 的期待数必须在三档取证前旋转**(§5 详述),否则取证无解死锁。

---

## 4. 保持不变式(禁止触碰面,逐条 grep 复核)

升级轮不改这些面,动了就是回归:

- `engines.dsh` 恒 `"*"`(最大容忍度,用户裁定)。
- check-pins 的 `(g)` `engines.dsh` === `dshRange`、`(h)` `"*"` 回缩断言、三钉等值、`matrixTraceability`(WR-06 回溯)——全部逐字节。
- **文法/策略分层现状**(Phase 14 已定型,是本轮工具而非本轮对象):
  - `parseVersion` = **文法层**:新旧两种形态都可解析(旧后缀形态任意 gsd-ver 均可解析);
  - `validateVersion` = **策略层**:`LEGACY_RELEASES` 实现常量(白名单)放行已发布旧串、新形态按 `matrix.gsd` 轴;
  - **发布门/安装门不得接线 `validateVersion`**(接线会把新方案 `1.24.0-x` 这类组合放行——IN-01 恒不接线裁决)。
- `pins.currentLine` 与 `pins.lines` 结构、`LEGACY_RELEASES`、历史 `1.x.y-*.dsh022` 字面、README「零具体版本串」不变式、NOTICES 旧行字节。
- 构建产出的五树(skills/gsd-core/hooks/config/scripts)是 gitignored 生成物,永不手改、不为绿而补丁。

**版本字面旋转的完整清单**(§5 展开,这里给出全集):`build.mjs` 默认 `GSD_VERSION` → `build/assets/pins.json`(version + matrix.gsd 轴 `[NEW, OLD]`)→ `package.json`(version + description 里的 skills 计数)→ tests 锚点(version / docs-consistency / notices-consistency / build-docs-rotation / upgrade-surface)→ `CHANGELOG.md` 新 dated 首条目(== pkg.version)→ `.github/workflows/compat-matrix.yml` 七格(6×NEW + 1×OLD 回归档)→ BUILD.md 锚(成功形态三数、§⑨ 示例对)→ README/locale 计数字样。验证:`node build/lib/check-pins.mjs --offline` exit 0 + `pins: all consistent (line dsh022)`。

---

## 5. 全链锁步执行细节(逐条)

1. **build.mjs**:默认 `GSD_VERSION` 恰 1 个新字面;格式 regex 与历史叙事行逐字节不动;计数注释同步旋转(如 `:11` …/72→73)。
2. **pins.json / package.json**:version 与 matrix.gsd 同步;其余键零触碰。
3. **compat-matrix.yml**:7 格 6×NEW + 1×OLD;若只有 2 轴值不变更,只改字面。
4. **CI 回归格 gate C 注入**(必做;v2.2 的红灯修复):
   - `tests/run-gates.sh` gate C:期待数用 env 注入:`EXPECT="${GATE_C_EXPECT_SKILLS:-<当前轴 skills 数>}"`;比较与报错都用 `$EXPECT`;每文件 1× adapter 循环逐字节不动。
   - workflow「build + gates」步加 `env:  GATE_C_EXPECT_SKILLS: ${{ matrix.gsd == '<OLD>' && '<旧 skills 数>' || '<新 skills 数>' }}`(**env 键必须排在 `run:` 之后**,compat-matrix.test ⑦ 逐行断言该载荷面)。
   - BUILD.md 里 gate C 计数描述同步注入口径。
   - 探针:默认值正向(新树下 exit 0)、注入旧值负向(新树下 exit 2「expected OLD, found NEW」)、fixture 旧树双向。注意:旧数在 CI 的回归格构建才触发,本轮先补 env 注入再谈绿灯。
5. **守卫测试旋面**:`build-docs-rotation` ① 的「零 OLD」恒要改成「恰 1 且恰为回滚全字面 `OLD 版本串`」(旧版本号在新计划里只许以回滚示例存在——FL-07);`notices-consistency` 增 `ROW_<NEW>` 常量 + 序列断言;`upgrade-surface` 计数 72→73 型。
6. **BUILD.md:16 活体计数**:新增 test() 注册以零为默认,确需负向 fixture 才加;若负向 fixture 必须加注册:预测 → 同波旋转 `:16` 与⑤ → 全量实测 → 不再一致如实回填(实测为准,禁凑预测)。**skip 面身份逐条**:全量输出 `ℹ skipped N`,N 中每个都要归因(uat-harness live 档、hook live 档等),skip 不记 pass。
7. **CHANGELOG**:`[Unreleased]` 保留空段,其下按 Keep a Changelog 格式加 `## [<插件新版本>] - <日期>`(日期=执行当日;发布日 != 执行日时在发布波回旋)+ `### Changed` bullets(引擎、notices、compat 轴、skills 计数……);发布波再补 `### Fixed`/`### Added` 如实分类。
8. **旧串白名单宇宙**:发行串的生存面 = CHANGELOG 历史条目 + version.test 回归样本 + `build/lib/check-pins.mjs` 的 LEGACY_RELEASES 常量 + BUILD.md 回滚示例(恰 1)+ build-docs-rotation 等守卫字面。排除 node_modules/.build-cache/产物五树/.gsd-build-tmp/.planning 后,`grep -rln '<旧发布串>'` 输出集必须**逐文件可解释**且恰在设计面内——集合外出现即红(⚠ 别把 13 轮「恰 {CHANGELOG, version.test}」旧判据当成恒等式:那是 LEGACY 常量定型前的快照)。
9. **收口命令**:`node build/lib/check-pins.mjs --offline` exit 0;全量 `node --test --test-concurrency=1 tests/*.test.mjs` exit 0、fail 0、build-smoke 真跑未 skip(输出含真实构建 + gates 行)。v2.2 基线是 102/95/0/7——数字每轮会变,BUILD.md:16 回填纪律(预测→实测→回填)是唯一合法路径。
10. **升级不变式三件套**(1.24 轮 UPG-04 形态、1.23 轮同族判据;每轮必查):① 计数等值——skill 文件数 == `^name: gsd-` 行数 == commands 数(现由 upgrade-surface ② 承保);② 上游参考面字节守恒——`references/context-budget.md` 等「本轮不应动」的上游文件 cmp BYTE-IDENTICAL;③ **升级后包上真实可用性探针**——一次性 home + 隔离宿主树实装新快照 → row-probe 两行 load + TOOLTABLE/TOOLSCHEMA 含关键工具(如 read_context_budget)+ DONE/ERROR/dsh-exit 现场读数。判据形态永远是「真实消费路径」,不是 ls 数文件。
11. **桥接行为回归**(引擎换血后必跑):5 个 DSH 方言钩(secret-read / context-monitor / injection-scanner / workflow 系 / agent 系)与 3 个共享 lib 在新引擎形态下过 uat-harness ①② + bridge-gate + on-crash-chain。宿主行为依赖舱(如 ON_CRASH)按三段静态推断定级:**消费点 grep → env 键源码核实 → 宿主级未实测声明**;能 live 则活跑,不能 live 则如实 tier,不冒充。
12. **取证与全量测试并发禁令**:全量 `npm test` 会经 build-smoke 原地重建产物五树,与 ④ 档取证/审计读取**互斥**——取证波期间禁跑全量。两个连带事实:build-smoke 的构建版本恒读 `pins.matrix.gsd[0]`(禁止为「多验一格」临时调轴序,会把产物树重建回旧引擎);测试内 execFileSync 的 stdio pipe 会吞 build 输出——**「npm test 输出含 fetched/gates 行」类计划门按构造不成立**,证据只能取直接构建 stdout(计划缺陷如实记 SUMMARY,代偿等价)。

---

## 6. 发布前门(①-⑧ + 候选自证)

门序严格串行(一次只跑一条构建型命令);每步 stdout tee 进证据册,**pass/skip 实数如实录档、不合成数字**;证据册末尾生成 sha256 自索引 index.sha,全卷可核可重跑:

- ① 就绪锚:check-pins off、pkg.version 自洽、registry 前态(latest=上一版、versions 不含新版本串);
- ② 全量 exit 0 + fail 0 + skip 逐条身份;
- ③ build-smoke 专跑(全量内含,单列数字);
- ④ row-probe exit 0 + marker;
- ⑤ plugin-boot/bridge 面;
- ⑥ pack-contents(npm files 白名单断言——build/、tests/、docs/、NOTICES 不进包是设计,别自作聪明补进白名单);
- ⑦ 命名机判:`parseVersion('<新串>')` 双形态断言 + `validateVersion('<旧后缀杂交串>',pins) === false`(策略层);`validateVersion` 不接线发布门;
- ⑧ prepack 单次(exit 0、gates 行、fileCount);
- **候选自证**:prepack 产物 tgz 双哈希入 `candidate.shas`(该文件=权威,verify 重跑 prepack 会覆盖旧候选,任何地方引哈希都必须回同步 candidate.shas 现值——A 类偏差记入 SUMMARY);
- profile 六庭(判据环境 = 一次性 mkdtemp,真实 ~/.dsh 只读指纹:before/after 相等);
- BUILD.md:16 随此轮实测回填(发布执行日的本地/CI 子句口径)。

---

## 7. 发布面

1. **CI_GREEN_SHA 硬闸**:先 push(触发 compat-matrix),再 `gh run list`/`gh run view` 现场读回**七格全 success**(含回归格)。绿 sha = `CI_GREEN_SHA`。未绿:先修 §5.4 类问题,禁止用「本地门代替 CI」直接发布。
2. **纯性守卫三断言**:① CI_GREEN_SHA 是 HEAD 祖先;② `CI_GREEN_SHA..HEAD` 差集全部落在豁免面(.planning/文档类);③ porcelain 非 .planning 干净 + 三旁路 env 未设。
3. **dry-run**:`npm publish --dry-run --registry https://registry.npmjs.org/ </dev/null`——记录 exit 0、gates 行、fileCount 与 candidate 对账。
4. **OTP 检查点(无 Automation token 时 = 发布全流程中唯一无法 defer 的人工断;有 token 时本步自动通过,但 §7.5-7.6 的发布后验证与 E401/E403 停驻纪律不变)**:
   - 发布 = 用户凭据持有者执行,机器零代输、零轮询。
   - 写 `*-PREPUBLISH-HANDOFF.md`(phase 目录):发布命令字面、发布后验证清单、三腿口径说明;
   - 通知用户 → 收取回执 → 再 resume。
5. **发布后验证**:registry 回读(`npm view dsh-gsd@<NEW> dist dist-tags.latest versions --registry https://registry.npmjs.org/`)并传播窗重试(1.26 轮实测从发布回执到可读约 10 分钟——窗按 15 分钟,更稳的翻转判据 = 该 view 不再 E404 且 packument `time.modified` 已更新;窗内不判红,窗尽仍不可读 = 停驻上报,不伪造);下载 tgz sha1 现场复算 == dist.shasum;fileCount 与候选对账。
6. **三腿对照**:腿1=candidate.shas、腿2=dry-run 清单、腿3=registry-tgz 解包清单——leg2==leg3 清单 cmp 恒等 + sha1 字节判据;逐字节等值对构建 nonce 按构造不可达,不作判据。
7. **GitHub Release**:`gh release create <NEW> --target <CI_GREEN_SHA 全 40 位> --title <NEW>`(标题=纯版本号、正文双语中文在前 + Added/Changed/Fixed 分类,取 CHANGELOG dated 条目);回读四字段:isDraft=false / isPrerelease=false / name=/ targetCommitish。tag 由 gh 自建,零手工 tag/push。
8. **恒不做**:deprecate 旧版(用户裁定)、dshmarket PR(版本无关)。

---

## 8. 收尾归档

1. CHANGELOG dated 条目日期 == 实际发布日(不同则如实旋)。补 `### Fixed`(本轮红灯修复)。
2. PROJECT/MILESTONES 状态句翻「已发布(npm latest + GitHub Release)」;ROADMAP 勾齐随引擎 transition;REQUIREMENTS checkbox+Traceability 全 Complete(引擎 transition 只勾部分 ID,剩余手工勾——v2.2 实况:phase.complete 只更新它判定的边)。
3. 注解 tag:`git tag -a milestone-x.y -m "…"`(指向归档树;push 之——需 workflow scope 的远端,单 git ls-remote 会抖,可走 `gh api` 复核)。
4. audit → complete → cleanup 链:`/gsd-audit-milestone`(四轴:需求覆盖/跨 phase 集成/tech debt/偏差面)→ status passed/gaps_found 路由 → `/gsd-complete-milestone`(归档)+ `/gsd-cleanup`(phase 目录归档入 v*-phases/)。
5. 大数边界汇总:两 phase(追平/发布)· plans · tasks · commits · 全量测试终值。归档后 REQUIREMENTS.md 被删除(新里程碑重建)。
6. push 全量,origin 与本地同 sha 后任务才算完(远端 sha 复核优先走 `gh api repos/pfmiles/dsh-gsd/commits/main --jq .sha`——github.com git 通道 DNS/SSL 抖动时本地 fetch 会假阴性,api 通道 1.26 轮全程稳定)。
7. **归档波提交形态**:引擎 complete-milestone/cleanup 产生的是目录搬移(rename)与 REQUIREMENTS 删除(delete)面,`gsd commit --files` 会 skipped 这类件(1.26 轮两次踩坑)——改用 `git add <具体路径清单>` + `git commit` 收口;仍是面清单,禁 `git add -A`。

---

## 9. 无人值守裁决表(最重要)

| 场景 | 裁决 | 依据 |
|---|---|---|
| 可逆技术选型(证据目录名/计划切分/探测语句写法/提交粒度) | **自动**,记入 CONTEXT「Decided autonomously」或 PLAN-CHECK | 成本=0,可改 |
| 计划门与锁定实现冲突(门断言 vs 已发布语义) | **锁定实现/测试胜**,按实现语义修 plan 门,PLAN-CHECK 登记修正 + commit | v1.25.0-1 ⑦ 门(文法 null vs 策略 false)先例 |
| 计划内部字面 vs 硬同意门(如 token 数 4 vs 3) | 以**硬同意门**为准,语义不变改造词 | FL-02/GATE_C 三处旋转先例 |
| 门机械不可满足(取时长 bug / 字面与自身注释矛盾) | 按**契约意图**等价改判据,逐条记入 SUMMARY 偏差节 | 六条任务门裁决先例 |
| 计数/文件计回归格等 CI 红灯 | **先修 CI**(env 注入/锚旋转),修完 push 重跑,CI_GREEN_SHA 成立才能走发布 | gate C 72/73 死锁实锤 |
| 网络抖动(github/npmjs) | **重试循环**;registry 失联→诚实停(write-to-file evidence + 停驻),绝不降级镜像为事实源 | 铁律 |
| 需要用户权限/OTP/凭据 | **停驻等用户**,前置面全部先做完 + HANDOFF 文件;任务恢复判据 = 用户回执 | OTP 断点 |
| 技术债/advisory | 有 owner 就**defer至最后**(audit/cleanup 环节登记) | 审计链 |
| tier=未实测 行为面 | 显式承保 + Residual,不 block 主线 | 承保口径 |
| 点名特化 skill 被删/改名(如 `CONTEXT_BUDGET_SKILLS` 目标) | 镀层修正面:① must-have 断言先红(不静默)→ ② 显式裁决:改名单映射 或 显式退役镀层——二选一,进「DSH 方言承保」分支并附证据 | §12.2 |
| 上游删除/合并 hook 且 repo 侧守卫/测试引用它 | 显式退休或旋转守卫(证据入 SUMMARY),绝不静默留僵尸断言 | §12.3 |
| 上游新增**硬依赖**而 DSH 无对应宿主面 | **停驻通知用户**(不可自动解决:升级与「带新能力发布」两条路须用户裁定);advisory/可选依赖才可失败降级/惰性进包承保 | §12.4 |
| 版本串/文法/新能力 | **不改**,若新版要求则切成单独里程碑并通知用户 | 本指南范围封顶 |
| 决策留痕 | 无人值守下仍按轮次维护 `N-AUTO-DECISIONS.md`(或沿用 CONTEXT/PLAN-CHECK 偏差节):每条自动决策记触发点/选择/理由 | 1.24 轮 10-AUTO-DECISIONS 先例 |

**诚实底线(违者即红)**:永不改断言凑绿;永不伪造注册数;证据只来自现场 stdout/文件;执行者与判定者分离(独立子代理优先;委派深度耗尽时以内联独立复核轮 + 脚本现场重推代替,形态如实声明)。

---

## 10. 失败与恢复协议

- 任何一步失败 → 证据文件(路径)写进 phase 目录/SUMMARY(「偏差节」)→ 停下上报。恢复令牌:引擎 `phase.complete` 的 stale 闸会拦「verification 覆盖文件后改过」;重跑 execute-phase(或按 covered 清单重算 digest 回填)。**VERIFICATION digest 纪律(1.26 轮两次实战)**:verifier 产出的 `*-VERIFICATION.md` 必须用引擎命令 `gsd-tools verification fingerprint <phase_dir> --files <covered 文件清单>` 生成 `covered_files` + `covered_digest` 原样写入 frontmatter——手写或缺 digest 会被 `phase.complete` 的 stale 闸拦截(Phase 16 踩坑回填、Phase 17 固化);派发 verifier 子代理时 prompt 必须自带此步。
- 中断恢复:STATE.md(Current Position/Stopped at)+ phase 目录 + git log 三重判据;`/gsd-autonomous --from <phase>` 续跑。
- 防御面:波内零 git 写;提交一律 `--files` 面清单(禁 `git add -A`);真实 `~/.dsh` 只读;evidence 目录 gitignore。

---

## 11. 成功判据(exit criteria,全部满足才算完)

- [ ] `npm view dsh-gsd dist-tags.latest` == 新版本串;registry-tgz sha1 == dist.shasum;三腿对照恒等;
- [ ] GitHub Release 存在(`/releases/tag/<新版本串>`)且 isDraft=false、targetCommitish == CI_GREEN_SHA;
- [ ] remote tags:matching 新版本串 tag 与 milestone 注解 tag 都在远端;
- [ ] 全量测试最新一轮 exit 0 + fail 0;
- [ ] audit passed;里程碑归档文件在 `.planning/milestones/`;ROADMAP 收缩、REQUIREMENTS 换新;
- [ ] origin/main == local HEAD,工作树干净;(按 §8.6 优先 gh api 读远端 sha,本地 fetch 抖动不作假阴性)
- [ ] 无 deprecate、无 dshmarket PR。

---

## 12. 三类变化面的专项处置(补充 §2,本指南的覆盖封顶)

### 12.0 先认清「构建期镀层面」清册(现状,升级后仍成立)
dsh-gsd 的构建不是原样复制上游,而有三层镀层。这三层是上游改动最先打穿的部位:
1. **通用适配器注入**:build.mjs 用 `injectNote` 给每个 skill 文件的 frontmatter 结束行(第二个 `---`)之后注入 `gsd:dsh-adapter` runtime note;无 frontmatter 的 skill 只 `console.error` + continue(**fail-open**)。
2. **点名镀层**:`CONTEXT_BUDGET_SKILLS` 把 `read_context_budget` 检查点文本注入固定三个 skill(gsd-execute-phase / gsd-progress / gsd-health);目标缺失只 `console.error` + continue(仍 exit 0)——**最典型的静默缺失面**。
3. **注册/桥接衍生面**:`config/gsd-hooks.json` 与 `build/assets/gsd-hooks.json` 构建期同步、17 command hook 注册面、bridge/适配器对上游 hooks 的代换。

规则:**每个镀层面在差异清单里必有「点名目标仍存在且形状正确」的显式 must-have 断言**(如 `diff` 后逐个 `test -f` + 双 `---` grep)。grep 不到的缺失,必须按 §9 表给处置,不许「构建绿就当它没事」。

### 12.1 版本契约面
凡 dsh-gsd 里有「宿主服务读取形状」的模块(见 context-budget 的版本契约注释:0.2.2-rc.5 实测 D-14),上游一到新版就比对:
- 上游仍直通→契约注释逐字保持;
- 上游形态变→**实测再改写契约注释与断言**(以现场实测为准,不照抄旧注释)。

### 12.2 skills 更改/新增/删除
- **added**:清单抓「+N 个新 skill」;通用适配器自动随之注入,无需改注入逻辑;随后 gate C 总计数、README/locale 计数、package.json description、BUILD 锚、upgrade-surface ② 同波旋转到新总数。
- **renamed(现显示为 +1/−1)**:**不能当 added+deleted 简单合计**——先 check 新名是不是旧 `CONTEXT_BUDGET_SKILLS` 目标或其它镀层清单目标的改名;若是,镀层映射要跟着映射到新名,否则上下文检查点/适配器静默漏装。
- **changed**:计数不变,内容变——重点保证 frontmatter 齐全、`^name: gsd-` 留全、无机器绝对路径(gate B);若属点名镀层目标,旧注入块会被 strip 再重注入,构完产物 diff 允许出现该三文件差异块(设计面)。
- **deleted**:① 非点名目标→只旋转计数与白名单宇宙;② 点名目标被删→**断言先红**,然后显式裁决:改映射到幸存的新目标(替换)或退役该镀层(带理由地删条目 + 相应守卫旋转),二选一,绝不静默缺失;③ 任何删除面的选择结果都要进「DSH 方言等效·显式承保」分支并附证据链。

### 12.3 hooks 变更
把 hooks/hooks.json(或上级 hooks 目录)的每个 diff 项归为三类并逐条落表(钩名/旧/新/处置/证据):
1. **存量钩语义漂移**(载荷形状、basename 行为、ON_CRASH 字面、env 出身)→ 与 dsh-gsd 已有等价体(secret-read / context-monitor / injection-scanner / FileChanged 桥)逐条对拍:兼容 → 直追平 + 回归;不兼容 → 改 DSH 方言面,显式承保。
2. **新钩**:Claude 侧启用、DSH 无宿主事件或 fail-closed 面 → 二选一显式决策:惰性复制/不接线(承保 tier=未实测、default off,注册面零改动)或拆「新能力里程碑」(须通知用户)。
3. **钩删除/合并**:`grep` repo 侧是否有引用(测试断言 / 17 注册面 / 文档);有 → 旋转或显式退役该守卫(记 SUMMARY + 证据);无 → 只随计数旋转。任何引用面不允许留下「对着空气断言」的死守卫。

### 12.4 宿主基础设施增删(context-budget 这类)
判定树——上游每个新增依赖 X / 删除 X 都要走一遍:
```
上游新增依赖 X
 ├─ DSH 有对应服务(必须实测认定)→ 方言映射层 + 至少一次 runtime 读值探针 → 承保
 ├─ DSH 无对应服务,且 X 仅 advisory/可选 → 失效降级或惰性进包,显式承保(tier=未实测)+ Residual
 └─ DSH 无对应服务,且 X 是硬依赖 → 停:不能直接发布;通知用户二选一(拆新能力里程碑 / 不带 X 发布〔用户裁定〕)
上游删除 X
 ├─ repo 侧有映射/桥接/测试依赖 X → 显式回退映射(rotate 守卫)或保留为 compat 层并注释理由
 └─ repo 侧无引用 → 只作字节差异记录
```
- 先例与告警线:tokenMeter 缺失→三值 source 归因 fail-closed;FileChanged 事件缺失→PostToolUse 等效通道(另开 milestone);agents 目录缺失→DSH 适配注记。**新增宿主联动特性在 DSH 无对应宿主面 = 新能力,不是升级轮的范围**;硬依赖成环时,停驻通知用户是唯一合法出口(§9)。
- 所有依赖宿主服务的模块,升级轮必须**现场重跑一次 runtime 契约探针**(读值形状断言),旧 round 契约注释(如 0.2.2-rc.5 实测注释)失效则按实测改写并记录。

---

## 13. 三轮升级磨出的 Common Pitfalls 速查(上文未含的老坑,逐条是血)

> 出处:`.planning/milestones/v2.0-phases/06-gsd-1-23-0/06-RESEARCH.md §Common Pitfalls`(P1-10)与 v2.1/v2.2 轮偏差记录。每条都是「按构造或按历史必踩」的坑,升级轮执行到相应位置前先对照一遍。

- **P-镜像取件**:`build.mjs` 的 ④ 档 `npm pack` **不带 `--registry`**,吃执行机 npm 配置(作者机器默认 npmmirror)。所以 ④ 档的「exit 0」只证镜像能下,不证 canonical 字节——字节判据只能靠事后双哈希;镜像永不作为事实源。npm cache 离线模式永不进代码路径(ENOTCACHED + 镜像 302 把缓存键带偏),离线兜底 = ①/②(及 ③ `GSD_PACKAGE_DIR` 解包档)。**1.26 轮起**:④ 档执行环境显式 `NPM_CONFIG_REGISTRY=https://registry.npmjs.org/` 直取 canonical(裁决 D-10,见 §3.4),镜像滞后不再阻塞,字节判据不变。
- **P-缓存单源**:`.build-cache` 的 tgz 是 ② 档唯一来源;④ 档移档窗口中断 → ② 档永久 exit 1 且 build-smoke 从「跑」变「skip」(整卷数字滑一档,如 50/8→49/9)。移开→构建→**无条件归位**→复算,单块串行,禁 trap、禁并发。
- **P-NOTICES 列序**:build.mjs `checkTarballIntegrity` 按列位取 `cells[3]`(shasum)/`cells[4]`(integrity)——NOTICES 表头与列序是**隐式契约**:只新增/更新行,永不插列/换列序(症状:明明 shasum 对得上却报 checksum mismatch)。
- **P-workflow 注释位**:compat-matrix.yml 被三条守卫锁定(⑦ 每个 `run:` 的**上一行**必须恰是四词 `if:` 门行;⑧(1) canonical 门行整行锚定;⑧(2) `matrix.expect` 在非注释行恰 2 次——守卫自身有 4 次绕过史)。注释只放 `matrix:`/`include:` 之上;`if:` 与 `run:` 之间禁插任何行;`env:` 键是 `run:` 的兄弟键,排其后。
- **P-README 七守卫**:README 被 docs-consistency 的 ①②③⑤⑦⑨⑫ 同时阅读(engines.dsh 串双语 ≥2、所有 `dsh-gsd@` 示例可被 parseVersion 拆、裸名 install 行 zh/en 各恰 1、盾牌在首个 H1 前、链接双语)。升级轮对 README **只做增量句**,不重排章节/不删徽章/不复制安装行;改完先单跑 docs-consistency(秒级)。
- **P-两套阈值尺**:上游 `references/context-budget.md` 用 30/50/70 档,插件重锚档是 50/65/75(在 context-budget.js)。比对「阈值面守恒」时 grep 别再混用两套数字(1.24 轮的 50/65/75 门曾因上游表本无此字面而构造性红,以 probe 现场默认值代偿)。
- **P-xxd 不可靠**:`xxd -r -p` 在部分 macOS 环境间歇 SIGKILL;hex→base64 换 openssl dgst -binary 或 node:crypto 双路复算,别把 xxd 管道写进自动化守卫。
- **P-探针工具选型**:无宿主 checkout 的执行机只有 `row-probe`(读 `DSH_INSTALL_DIR`)可用;`compat-probe` 只在 CI 的宿主安装树里跑得动——矩阵格真证据留给 CI 绿 sha,别为此往 repo 装宿主。判据环境一律一次性 mkdtemp,真实 `~/.dsh` 只读指纹(before/after 相等)。
- **P-计划行号漂移**:计划里对源码/文档的行号引用(如 CHANGELOG 条目行、BUILD 锚行)在跨轮必然漂移——**执行期一律以现场 grep 全量为准**,计划行号只作线索。
- **P-zombie 守卫**:hooks/skills 删除面若 repo 侧守卫仍引用,该守卫变成「对着空气断言」;处理规则见 §12.2/§12.3(显式退休或旋转,绝不静默留存)。

---

## 14. 每 phase 的 review 循环(用户硬性要求:循环至收敛)

1. **触发**:每 phase 执行波收口、verification 判定之后,启动 code-review 链(`gsd-code-review`,修复走 `--fix --auto` 同族入口)。
2. **范围**:该 phase 实现提交的源码改动面(git diff;`.planning/` 文档只作上下文,不在审查目标内)。
3. **每轮节奏**:审查只读先行 → 每个 finding 逐条修复、逐条原子提交 → 重跑受影响测试集 + `node build/lib/check-pins.mjs --offline`,以及全量 `node --test --test-concurrency=1 tests/*.test.mjs` 一次确认不回归 → 重跑 review。
4. **收敛判据(缺一不可)**:
   - 最近一轮 review 结果 = 0 crit / 0 warn / 0 info(`status: clean`);
   - `N-REVIEW-DISPOSITION.md` 台账内所有历史 finding 均为终态:`fixed` 或 `accepted-advisory`(附理由;**零 open、零无声残留**);
   - fixable 的必须修光;对**已发布/冻结面**(发布字节、npm files 白名单外文件)的 advisory 不强修,按「显式承保 / 移交下一窗口」处理并记 owner。
5. **上限护栏**:同一步骤「fix and retry」超过 4 轮仍未 clean → **停驻上报人类**,禁止无限循环,也禁止无痕跳过。
6. **分离**:审查者与判定者分离(独立子代理优先;委派深度耗尽时以内联独立复核轮 + 脚本现场重推代替,形态如实声明)。子代理分工总协议见 §15。
7. **校准先例**:v2.2 三个 phase 全部两轮收敛(R1 findings → 修复 → R2 0/0/0)。

---

## 15. 上下文预算与子代理分工(防主会话上下文膨胀)

1. **教训**:早期升级轮让 gsd-autonomous 的全部步骤在主会话内联跑完,上下文增长极快、直达压缩区间。DSH 的 `dispatch-should-flatten` 返回 `true`,工作流默认走内联分支——**根编排器不要依赖它:每个 stage 主动 `subagent` 派发**,这是 v2.2 全程的实测形态。
2. **标准分工(每 stage 一个子代理,根按序派发)**:
   | stage | 派发对象(角色) | 说明 |
   |---|---|---|
   | research + plan | 1 个子代理(gsd-planner 角色) | 产 RESEARCH/PATTERNS/PLAN×N + PLAN-CHECK,波内零 git 写,提交归根 |
   | execute | 1 个子代理(gsd-executor) | 按 PLAN 执行;波界由根提交,回传「改动文件清单」供根推 CI |
   | review 循环 | 1 个子代理(gsd-code-reviewer + gsd-code-fixer 两角色维度,§14) | 循环至 clean,逐 finding 原子提交 |
   | verifier 复核 | **根另开的独立子代理会话**(gsd-verifier 角色)——绝不与执行者同会话 | 判定者/执行者分离 |
   - 根自己只保留:里程碑状态机(transition / phase.complete)、波界 `gsd_run query commit`、push、子代理编排与最终报告阅读。
3. **派发纪律**:
   - DSH **无 agents 目录**(`agents_installed:false`):派发前读 `gsd-core/agents/gsd-<role>.compact.md`(有则优先),把 role/required_reading/config **原文**放进子代理 prompt;
   - 子代理**不能嵌套**(委派深度 0):子代理内部遇到工作流要求的「再派发角色」,一律按角色 contract 内联执行 + 自写独立脚本现场复核,并在终报里如实声明执行形态;
   - **prompt 自足**:把该 stage 的全部事实(锁定决策 / 先例 / 技术事实单 / 文件清单 / 边界命令)写进子代理 prompt,不依赖对话上下文;子代理结果落文件(SUMMARY / evidence),完成核对以「文件系统 + git 状态」为准;
   - **并行只允许文件系统互斥的 stage**(例如 verifier 复核与 CI 观察并行);涉 git 写 / npm build / 发布子代理同一时刻只能有一个持有写侧。
   - **判据环境 env 红线**:隔离安装一律显式 `--prefix <mkdtemp>` 旗标;禁 `npm_config_*` env 形态(1.26 轮 17-verifier 误用 `npm_config_prefix` 污染仓内 node_modules,已手术清除+基线复证——教训入册,verifier/executor prompt 必写)。
4. **上下文卫生(根侧)**:
   - 根只读子代理最终报告的关键行;证据细节留在证据册与 phase 文件,不整段粘贴回主上下文;
   - **波界用 `read_context_budget`**:notice → 收尾当前任务不再开大块;warn → 状态写盘、交新会话 `/gsd-autonomous --from N` 续跑;critical → 停手保存状态(与 §10 恢复协议配套)。
5. **先例**:v2.2 三个 phase 的 planner / executor / reviewer / re-verifier(重验证)全部子代理化,主会话每个 stage 只增「最终报告 + 提交行」量级,全程无压缩、无内联膨胀。

---

## 附:三轮升级的校准数字(供后续轮做量级参考)

| 轮 | 引擎 | skills | trees | rewrote | 全量测试 | CI |
|---|---|---|---|---|---|---|
| v2.0(基线迁移) | 1.20.1→1.23.0 | 72→72 | — | — | 58 registered | 矩阵沿旧格(七格于 08.1 定型) |
| v2.1 | 1.23.0→1.24.0 | 72→72 | 76 | 298 | 99 registered | 七格(1.23 回归档) |
| v2.2 | 1.24.0→1.25.0 | 72→73 | 77 | 300 | 102/95/0/7 | 七格,回归档需 gate C env 注入 |

v2.2 发布面回执(参考锚):npm dist.shasum `e11505c0d68564c2060515e7fa033119fb165730`、fileCount 1002、GitHub Release `/releases/tag/1.25.0-1`、CI_GREEN_SHA `8653db7`(run 49315598497)。数字每轮必变,收到的新值永远以现场实测 + BUILD.md:16 回填纪律为准。
