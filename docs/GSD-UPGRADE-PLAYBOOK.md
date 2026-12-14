# GSD-UPGRADE-PLAYBOOK.md — gsd-core 升级追平做法指南

> 一份版本无关的通用指南:当上游 `@opengsd/gsd-core` 发布新版本时,dsh-gsd 如何**适配 → 取证 → 发布**新版以追平。
> 依据两轮完整实战:v2.0 Phase 06(引擎 1.20.1 → 1.23.0,归档 `.planning/milestones/v2.0-phases/06-gsd-1-23-0/`)与 v2.1 Phase 10(1.23.0 → 1.24.0,归档 `.planning/milestones/v2.1-phases/10-gsd-1-24-0/`)。
> 构建机制细节以 [BUILD.md](./BUILD.md) 为准;本文只讲「照什么顺序做什么、每一步的判据是什么」。

---

## 0. 用法

- 每次追平前通读一遍,照第 3 节主序列执行;第 1/2 节的铁律与裁定是禁止违反项。
- 证据纪律是硬要求:关键 stdout **逐字抄录**进 plan/evidence;每条结论标证据档位(`实测 / 静态推断 / 未实测`),不得把推断写成实测、不得伪造现场绿。
- 数字门(测试总数等)是**判据不是仪表**:禁止改断言、改活体计数凑绿。

---

## 1. 铁律(两轮共验,顺序即机制)

1. **LOCK 顺序**:先补 `THIRD-PARTY-NOTICES.md` 的 canonical 行,再改 `build.mjs` 默认 `GSD_VERSION`。倒序会以 `no record` exit 2 拦截——这是机制不是故障(10-RESEARCH §Canonical Registry Facts;06-RESEARCH §Summary)。
2. **单一真源**:`pins.json` 是版本与矩阵轴的真源,`package.json` 是执行真值;两者漂移由 `check-pins` exit 2 抓。`compat-matrix.yml` 里的 7 个**字面** gsd 格必须与 pins 同波同改,否则 `compat-matrix.test` ② 红。
3. **canonical 只认 registry.npmjs.org**:镜像(npmmirror 等)只作字节对照,判据是字节不是来源;证据行里记实测 registry。
4. **双哈希**:`dist.shasum`(sha1)+ `dist.integrity`(sha512 base64);`checkTarballIntegrity` 按列取值的**列序是隐式契约**,插列即静默错位(06-RESEARCH Pitfall 7)。
5. **gate 证据只认 `node build.mjs` 内嵌 stdout** 的 `gates: all passed (A/B/C)`;单独跑 `run-gates.sh` 是空心绿(06-RESEARCH:309)。
6. **每档取件六要素证据行**:档名 + tgz 绝对路径 + SHA-512 + SHA-1 + exit code + 该档专属 stdout 标记行;①/② 档的 tier token 字面不同、不可互替。
7. **诚实降级**:依赖网络/宿主/一次性 profile 的判据跑不动时,按既定 L1/L3 降级并写明承保面(10-04-PLAN Task 3;10-AUTO-DECISIONS 决策4)。
8. **发布决定在执行轮写入**,不留到 Phase 12(10-CONTEXT 与 10-VERIFICATION 的 Deferred 教训)。

---

## 2. 发布面裁定(用户拍板,长期有效,直接照抄)

- **不 deprecate**:任何旧版本永不执行 `npm deprecate`。
- **GitHub Release**:标题 = 纯版本号;正文 = 双语(中文段在前、英文段在后,内容镜像),按 `### Added / Changed / Fixed` 分类(没有的类不设空段);正文取 CHANGELOG 对应条目 + 英文镜像。
- **dshmarket**:描述版本无关、不写版本号与可变数字;仅「核心能力新增」时才开描述 PR(例行版本变化不再触发)。
- **发布树 sha**:= CI first-green 的 headSha,同一值贯穿 push/publish/Release(`--target`),简称 `CI_GREEN_SHA`。
- **版本串**:`<gsd-ver>-<rev>`;换 gsd-ver 时 rev 归 1;同 gsd-ver bug 修复时 rev 逐次 +1;prerelease 不进版本串。版本串**不含** DSH 发布行标签(自 1.25.0-1 起;更早版本为带 `.dsh<line>` 后缀的历史形态,按历史白名单放行)。发布行标签已内部化:目标发布行 = pins.json 顶层 `currentLine` + `lines.<key>` 纯代号键面;新宿主版本(如 0.2.3)的正确消化 = 加进 pins.tested/matrix 实测备忘 + CI 真装跑绿;切换目标发布行时只改 `currentLine`(版本串不变)并跑 `check-pins --offline` 全绿(改动清单:pins.json currentLine 单点 → check-pins (g)-(k) 复跑,line 标签由 currentLine 解析)——字面源 = package.json + pins.json,机器只验证不生成。

---

## 3. 适配主序列(五阶段)

### 阶段 A:上游事实锁定

1. `npm view @opengsd/gsd-core@<新版本> dist.shasum dist.integrity --registry=https://registry.npmjs.org/` 取 canonical;镜像候选逐字节对照。
2. 补 `THIRD-PARTY-NOTICES.md` 新版本行(插旧行之上;**旧行与协议段逐字节不动**)。
3. 上游 tarball 双解包 `diff -rq` 作唯一事实源,产出差异清单:文件 delta 数、skills 变更份数、`hooks/hooks.json` 字节同/异、新 env(如 `ON_CRASH`)/新命令行形态/新 references。

### 阶段 B:差异面扫描与决策

1. 全文件锚普查(F-1..F-9 形态):build.mjs 常量与注释、NOTICES、pins/package/tests/CHANGELOG/BUILD/workflow 里**每一处旧版本字样**点名成表。
2. 给上游差异分类:**纯引擎升级**(直接追平) vs **宿主联动新特性**(上游加了 DSH 没有的事件/env/通道,如 1.24 轮的 `ON_CRASH`、`FileChanged` 等效)——后者的 DSH 方言适配单独切 plan,或显式 defer 并写进承保面。
3. hooks 注册面判定:`上游 hooks.json 两版本 diff == 0` → `config/gsd-hooks.json` 零改动;有改动 → 逐行同步并复查桥接行与 cordis effect 契约。
4. 决定本轮形态:是「举证轮」(代码已落地,本轮补证据)还是「执行轮」(从零执行)——两轮实战各出现过一种(06 为举证轮、10 为执行轮),plan 开头就写明。
5. 产出差异表:每行带 tier 标注(实测/静态推断/未实测),如 10-DIFFS.md 形态。

### 阶段 C:构建抬升

1. canonical pack 双哈希核验(`node:crypto`,勿用管道类工具)→ `.build-cache/opengsd-gsd-core-<版本>.tgz` 落位(gitignored)→ `rm -rf .gsd-build-tmp` 防 staging 残留合并 → `build.mjs` 默认值 + 陈旧注释切换(版本锚 regex 行与历史叙事行零触碰)。
2. 三档取件分档取证:① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack` 各证一次;④ 无完整性门,事后对残留 tgz 双哈希是唯一字节判据;缓存「临时移开 → 构建 → `;` 无条件归位 → 复算」单块串行(禁用 trap、禁用并发)。
3. 版本全链同波锁步:pins.json(version + matrix.gsd 轴)→ package.json → tests 锚点(version.test、docs-consistency)→ CHANGELOG 新 dated 首条目(== pkg.version,历史零改写)→ compat-matrix.yml 七格字面 → BUILD.md 全员锚行 + canonical 表 + 实测数。
4. `check-pins --offline` exit 0;旧形态版本串只由 check-pins.mjs 的 `LEGACY_RELEASES` 常量放行(恰等于 CHANGELOG 全部旧形态历史头,version.test 机器跨检恒定同步)。
5. **计数旋转(仅当上游计数变化)**。build 拷贝机制是全树再生:上游新增/删除 skills 会**自动**进包、自动注入 adapter、自动成为 `/gsd-*`(无需手工加文件);hooks 树同理。但以下硬编码计数是 fail-closed 门,上游计数一变构建即 exit 2,必须同波旋转:`tests/run-gates.sh` gate C 的 skills 总数(现“73”,三处字面)、README 双语字面、BUILD.md 锚(76 树/N×1 锚)。F-1..F-9 锚普查表就是为点名这类字面而建的。
6. **`"*"` 回缩断言是最大容忍度的机器门**:`check-pins` 里 `engines.dsh` 必须严格等于 `pins.json` 的 `dshRange`,且 `dshRange` 硬等 `"*"`(除 `"*"` 外一切形态 exit 2,收窄需先改断言本身)——任何把 `engines.dsh` 收窄成版本窗的改动会在本步被挡下;矩阵(cI 七格)只是实测备忘、不是闸,负向对照由 bridge-gate doctored fixture 承担。

### 阶段 D:回归与验证

1. `npm test --test-concurrency=1` 全量(唯一真实构建 = build-smoke;审计波严禁先跑全量再审计——产物树会在脚下重建)。
2. WR 负向:篡改缓存 → exit 2 + checksum mismatch;`DSH_UAT_LIVE=1` uat hook ①② 真跑;row-probe 两行可加载。
3. 不变式守恒:skills 总数守恒、`context-budget.md` 字节 cmp 零 diff、`read_context_budget` 现场探针(或诚实降级)、新 env 三段链判定。
4. 若本轮新增了测试:BUILD.md:16「预期 N」/「N/N」与 ⑤ 令牌锚**同波旋转**,CI/live 派生档算术闭合、首绿前标「预测型」。
5. 独立 verifier 逐条判定(执行者与判定者分离)+ code-review 修复闭环,输出 `-REVIEW-FIX.md`。

### 阶段 E:发布

1. 从用户侧上一版 `RELEASE-<版本>.md`(仓库外)复制改版,按锁定顺序执行 10 步:① push → ② CI first-green + BUILD.md:16 实测回填 → ③ npm publish(发布树纯性守卫;OTP 交凭证持有者)→ ④ propagation 窗口 → ⑤ 三腿内容对照(registry 自洽 / sentinel 归一化 diff 0 / 条目结构数)→ ⑥ 不 deprecate(已裁定跳过)→ ⑦ gh release create(标题纯版本号、双语分类 notes、`--target` 用全 40 位 CI_GREEN_SHA)→ ⑧ dshmarket(仅核心能力新增时)→ ⑨ 状态翻转(CHANGELOG 日期 / PROJECT / MILESTONES)→ ⑩ milestone 注解 tag。
2. 网络抖动(github.com git 通道)用 `-c http.version=HTTP/1.1` 重试;`gh release` 类操作走 api.github.com 通道时不受 git 通道抖动影响。

---

## 4. 数字门与失败模式速查

| 门 | 规则 |
| --- | --- |
| build exit 0/1/2 | 0 = 构建+gates 全过+staging 清理(唯一可信成功);1 = env/IO 缺失 fail-closed,staging 留痕取证;2 = gate/校验失败,阻断 prepack(详见 BUILD.md §⑤) |
| 双哈希 | sha1(`dist.shasum`)+ sha512 b64(`dist.integrity`);取值列序 `cells[3]/cells[4]` 是隐式契约 |
| 测试总数 | 逐 phase 追加;pass+fail = 注册−skip 恒闭合;BUILD.md:16 自配对恰 1 处由 docs-consistency 实算守护 |
| skip 三项前置 | 缓存在位 / `DSH_UAT_LIVE` 未设 / repo 宿主包为空——数字异常先查前置再解释 |
| CI 七格 | pins.matrix.dsh(6 实测值)× gsd[0] + 1 回归档;workflow 7 个字面 gsd 格与轴同波;宿主装走 `--prefix` 隔离树 + 固定 pnpm + `file:` add;`expect: install-ok` = 安装过程实测门 |
| 最大容忍度门 | `check-pins`:`engines.dsh` === pins `dshRange` === `"*"`,任何收窄 exit 2;矩阵只是实测备忘不是闸 |

---

## 5. 坑与教训清单(一事一条)

1. notices 行必须先于版本切换;倒序 `no record` exit 2 是机制不是故障。
2. 空心绿:单独跑 run-gates / 伪造 staging 根 / `plugin add` 静默跳过都 exit 0——只认 build 内嵌 stdout。
3. 镜像≠canonical:`npm pack` 不传 `--registry` 会吃本机镜像;证据行记实测 registry。
4. ④ 档窗口期严禁并发碰 `.build-cache`(WR-01 会在 finally 删真身);归位用 `;` 不用 trap。
5. 审计波零构建:先跑 `npm test` 会让 build-smoke 原地重建审计对象。
6. 不得改断言/活体计数凑绿;发现文档算术错记 backlog,不顺手修。
7. 文档守卫形状脆弱:workflow 注释只能插 `matrix:` 之上;BUILD.md 不得引入第二种「预期 N」形态;README 另有 7 条守卫。
8. 硬编码漂移是复审第一杀手:版本/窗口值必须指针式指向 pins;§⑦ 采样命令随目标版本换口径并留历史归档行。
9. pins 单真值反噬:临时动 `matrix.gsd[0]` 会把 build-smoke 产物树重建回旧引擎;compat-matrix.yml 另有 7 字面格。
10. `file:` 安装是冻结快照:先构建再 `add --force`;裸目录被 pnpm 解析为 `link:` 不装依赖 → 桥行被禁用。
11. 版本专属测试必须有引擎前置 guard(`TREE_ENGINE !== matrix.gsd[0]` 即 named-reason skip),否则旧树取证假红。
12. 散文数字(如路径改写面 N)要有机器锚(CHANGELOG↔BUILD 互锁 + build-smoke 对账),不写死抄数。
13. 活体计数旧令牌会失语义:守卫锚随 :16 计数旋转,否则变死锚。
14. 差异表每行 tier 必须与证据同级,未实测段显式声明(ON_CRASH 宿主段前例)。
15. 版本串文法:`<gsd-ver>-<rev>`(rev 纯数字、≥1、无前导零;rc 不入版本串);旧形态只在 `LEGACY_RELEASES` 白名单内放行——文法+currentLine+测试三处同改的旧纪律现已收敛为 parseVersion + resolveLine 单实现点。

---

## 6. 下次追平最易漏/最易错的环节(照单自查)

1. **首步倒序**:先动 build.mjs 再补 notices → exit 2,却误读为「升级坏了」。
2. **compat-matrix.yml 七格没同波换** → compat-matrix.test ② 红(「只差一个文件」型遗漏)。
3. **旧版本串残留**:旧形态白名单 = `LEGACY_RELEASES` 恰等于 CHANGELOG 全部旧形态历史头(version.test 承保);README/BUILD 方案句之外零旧文法叙述——BUILD.md 锚、docs-consistency 公文中漏翻/误翻。
4. **BUILD.md:16 活体计数**:本轮没加测试就不动;加了就同波转 :16 + ⑤ 令牌 + build-docs-rotation。
5. **`rewrote paths in N files`**:N 必须实测;build-smoke 对账锚会红忘改的数字。
6. **skip-pass 混淆**:前置(缓存/UAT_LIVE/宿主包)漂移后照抄上一轮数字——证据行必须当轮逐字抄录。
7. **staging 残留**:忘 `rm -rf .gsd-build-tmp` → fetched==new / staged==old 假红。
8. **上游新特性面**:新 hook/env/命令行形态先 raw diff 清点 + tier 标注;静态推断不得写成实测(ON_CRASH/FileChanged 两案是最大翻车点)。
9. **发布裁定忘接**:版本串/纯标题/双语分类 notes/不 deprecate/dshmarket 版本无关/sha 穿透——执行轮就写进 SUMMARY 与 runbook。
10. **诚实降级**:网络/宿主依赖判据跑不动按 L1/L3 降级写明承保面,不伪装绿。

---

## 7. 保障面与承保面(这份指南照做,保障什么、不保障什么)

| 问题 | 保障 | 机制 | 人工动作 | 承保边界 |
| --- | --- | --- | --- | --- |
| 上游新增 skills | ✔ 自动进包 | 构建全树再生(gitignored 产物树),新 skills 自动注入 adapter、自动成 `/gsd-*` | 旋转 hard-coded 计数:run-gates.sh gate C(现 73,3 处)、README 双语字面、BUILD.md 锚 | gate C 硬编码→不旋转则 exit 2 fail-closed(错也不是静默错) |
| 上游新增宿主联动功能 | ✔ 可支持(有既定工程路径) | 差异扫描(F-1..F-9 + raw diff + hooks.json 字节比对)必发现;「宿主联动新特性」单独切 phase 做 DSH 方言等效(FileChanged→PostToolUse write\|edit 通道先例),或显式 defer 写承保面 | 分类决策 + 等效实现 + tier 证据 | DSH 宿主不存在的事件(如 PreCompact)只能等效或承保,无法原样 |
| 发布版本真实可用、安装实测 | ✔ 保证(在实测矩阵内) | 10 步发布链;三腿内容对照保证发布字节;CI 七格 install-ok 在 6 个实测 DSH 版本上真装;uat-harness 一次性 profile 真装 + hooks 真跑;live 全量回归 | 证据逐字抄录、不伪装绿 | 未实测 DSH 版本安装放行但行为不保证(README 无闸声明叙事的另一半);第三方市场安装路径在工程闭环外 |
| 最大安装版本容忍度 | ✔ 有机器门 | `check-pins` 回缩断言:`engines.dsh` === pins `dshRange` === `"*"`,任何收窄 exit 2;矩阵=实测备忘非闸 | 无(升级不碰 pins.lines 即继承) | 容忍度=安装放行,不等于行为保证(同上一行) |

---

## 附录:两轮实战速览

- **Phase 06(v2.0,1.20.1 → 1.23.0)**:代码先落地后的**举证轮**;tracked diff 极小(workflow 注释 + BUILD.md:201);tests 零新增(58 口径,活体计数联动代价);真实 gsdtest profile 重装复验;README 上下文预算章节与 hooks 桥接自持随轮定型。
- **Phase 10(v2.1,1.23.0 → 1.24.0)**:阶段内**执行轮**;9 个 tracked 文件四波实翻;差异表 = 里程碑预研 387-file 清点 + F-1..F-9 锚普查 + raw diff 驱动 10-DIFFS(tier 标注);hooks 注册面零改动(上游 hooks.json 字节同);validate 追加 4 文件 12 条注册(→ 89)→ Phase 11 再 +10(→ 99);ON_CRASH 三段链判定、FileChanged 等效切给 Phase 11。
- **Phase 13/14（v2.2：1.24.0 → 1.25.0 + 版本串简化）**：执行轮。13 轮：Plan A 最小文法共生提前（parseDeclaredVersion 门面 + (d)/(e) 双路径，parseVersion/validateVersion/(g)-(k) 不动）；计数旋转例外前置（build.mjs 内嵌 run-gates.sh 透传 ⇒ gate C 73 必须先转否则三档必死锁）；autopause 承保声明（tier=未实测）；六条计划内门矛盾按 CONTEXT 锁定决议裁决。14 轮：文法终稿（单解析器 parseVersion 双形态 + validateVersion 分轴：新=matrix.gsd 轴 / 旧=LEGACY_RELEASES 白名单恰等于 CHANGELOG 旧形态历史头）；pins.currentLine 显式行定位（唯键规则退役）；README 零版本串不变式在方案句改写中守恒；dshmarket 备料「72/1.20.1」两处滞后事实随轮校正（catalog yml 冻结——版本无关裁定）。
