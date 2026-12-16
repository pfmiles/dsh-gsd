# 261216-g3h REVIEW — drop `./bridge/locale/*.json` export + negative INST-06 guard

- **Commit:** `0ee96e3` (gsd-quick 261216-g3h)
- **Files:** `package.json`, `tests/docs-consistency.test.mjs`
- **Depth:** quick
- **Reviewer:** gsd-code-reviewer
- **Verdict:** ✅ PASS — 0 CRITICAL / 0 HIGH / 0 MEDIUM. 见下 4×LOW+INFO 备注。

## Scope verification (vs CONTEXT D-1/D-2)

`git diff 0ee96e3^ 0ee96e3` 与 CONTEXT 的一一对应:

- D-1「恰好删一行」:✓ 只删 `"./bridge/locale/*.json": "./locale/*.json"`。保留键实测(Node `require` 解析后 exports keys):`.`、`./package.json`、`./locale/*.json`、`./icon`、`./bridge`、`./bridge/icon` — 与 D-1 keep-list 全等。
- D-2「负向守卫替换正向断言」:✓ 断言形态、位置(⑩ 内第三通道原位)、注释语体均按 D-2 与 Claude's Discretion 落地。
- D-3「不 bump version/pins」:✓ 两文件均无版本改动。
- package.json JSON 语法有效(`JSON.parse` 通过、无重复键/悬空逗号)。

## Findings

### INFO — JSON 有效,图标/主行/桥行运行时解析无意外改变
只减少一个 exports 键不会改变任何其余通道:主行 locale(`./locale/*.json`)、`pkg.icon`/`./icon`、子路径行图标 `./bridge/icon` 全部保留;`./bridge` 运行时入口(D-02 门)未动。实测宿主 `readPluginMeta('dsh-gsd/bridge', …)` 在导出移除后仍通过 `${specifier}/icon` 解析到 `./icon.svg`,返回 `{ icon }` 元数据(无 title/description) — 桥行图标通道保留,与 ⑩ 的「icon 三通道」断言面一致。

### LOW — 注释中的宿主行为声称:逐条对照安装版宿主 0.2.2-rc.5 源码,全部属实
对照的宿主真实源码(本机 checkout `node_modules/@deepseek-ai/dsh-*`,版本 0.2.2-rc.5):

- 「subpath 行按 `${specifier}/locale/en.json` 解析」— `dsh-app-boot/src/package-meta.ts:179` `optionalResourcePath(`${specifier}/locale/en.json`, parentURL)` ✓。
- 「缺此导出 ⇒ readPluginMeta 返回无 title 的行元数据」— `package-meta.ts:180` 解析失败(ERR_PACKAGE_PATH_NOT_EXPORTED 在 `missingResource` 白名单)→ 空字典;`localizedText`(:147-156)entries 为空返回 `fallback` — 而 subpath specifier 的 manifestPath 恒为 undefined(`:181` subpath 从不读 package.json),title/description fallback 均为 undefined。返回 `{ icon }`,即「无 title 的行元数据」— 措辞精确 ✓。
- 「插件管理器回落行模块名 dsh-gsd/bridge」— 行元数据来源:`dsh-plugin-manager/src/index.ts:1205-1207` `metaOf(row.name, base)`、`moduleName: row.name`;行名出自 `cordis.patch.yml:22-23`(`id: gsd-hooks-bridge, name: 'dsh-gsd/bridge'`)✓。UI 回落:`dsh-client-ui-plugin-manager/src/client/presentation.ts:140` `rowText` 的 `title: row.meta?.title === undefined ? row.moduleName : …` ✓。
- 「该导出存在时双行同显」— 历史归档 `12-REVIEW.md`/`12-REVIEW-FIX.md` 与移除前 exports 映射同证(桥行与主行解析同目标 `locale/*.json`,满足 `dictionariesOf` share-directory 校验)。
- `locale/en.json` 实测 `meta.title === "GSD on DSH"`,「双行同显 "GSD on DSH"」的两个 "GSD on DSH" 均落价实。

### LOW — 守卫语义正确,且比 `=== undefined` 更严
`!('./bridge/locale/*.json' in pkg.exports)` 带括号,无优先级歧义。`in` 是键**存在性**检查:任何 JSON 值(含 `null`/`""`)重新出现该键都会红,比 `pkg.exports['…'] === undefined` 漏掉 `null` 更严;JSON.parse 产物无原型链污染误报面。极端情况(整张 exports 被删)会抛 TypeError 红掉而非假绿。断言消息中的「回滚理由 + 再加固会双行同显」与 D-2 合同一致。

### LOW — 守卫只冻结「导出不存在」,不冻结端到端显示结果(决策已知的边界)
桥行最终显示 `dsh-gsd/bridge` 依赖三个未被本守卫直接钉住的宿主/仓库事实:(1) subpath 行不回读 package.json(`package-meta.ts:181`);(2) UI `rowText` 回落 moduleName(`presentation.ts:140`);(3) 行名保持 `dsh-gsd/bridge`。其中 (3) 已被 `tests/row-probe.test.mjs:24` 与 D-02 门钉住;但宿主若在将来版本改变 (1)/(2)(例如给 subpath 兜底 package.json 的 name/description),桥行可能经另一通道重新同显主行文案而本测试仍绿。这是 D-2 明确锁定的负向守卫形态的固有边界,注释已记录合同,不构成缺陷 — 记录为残余风险,供未来 DSH 升级回归面参考。

### INFO — 无消费方残留;套件口径不受影响
仓库全域 grep(排除 node_modules)确认 `bridge/locale` 的引用仅剩:新守卫行 + 冻结的里程碑归档(`12-REVIEW.md`/`12-REVIEW-FIX.md`,按决策 5 不动)。`hooks/`、`bridge.js`、docs、dshmarket 条目、pins 均无引用移除键。`import.meta.resolve('dsh-gsd/bridge/locale/en.json')` 现按设计返回 `ERR_PACKAGE_PATH_NOT_EXPORTED`,宿主的 `missingResource` 将其视为「资源不存在」,无崩溃路径。

## Executed checks

| Check | Result |
|---|---|
| `git diff 0ee96e3^ 0ee96e3` | ✓ 仅 2 文件,-1/+10 行,无夹带 |
| package.json JSON 合法性 + exports 键清单 | ✓ 有效;键集同 D-1 keep-list |
| 仓库内移除键消费者(grep,排除 node_modules) | ✓ 零(仅测试守卫与冻结归档) |
| 守卫语义(`in` vs `undefined`、优先级) | ✓ 正确且更严 |
| 图标/locale/主行解析是否受扰 | ✓ 无:仅删一键,其余通道逐键实测在位 |
| 宿主行为声称 vs 真实源码(readPluginMeta/presentation/index.ts/cordis.patch.yml) | ✓ 全部属实(0.2.2-rc.5 源码逐行比对) |
| 测试实跑 `node --test --test-concurrency=1 tests/docs-consistency.test.mjs` | ✓ 23/23 pass(⑩ 在内) |
| 全量套件 95/0/7-skip | 由提交者验证;quick 深度不复跑(环境型大套件)。`pack-contents` 无 exports 断言、files 白名单未动,受此变更影响的路径为零 |

## Verdict

**PASS(批准合并/保留)。** 变更与 CONTEXT D-1/D-2 逐字相符,JSON 有效,无消费方断裂,守卫语义严格且方向正确,注释中的宿主行为声称经本机安装版宿主 0.2.2-rc.5 源码全部属实。无 CRITICAL/HIGH/MEDIUM 问题;4 项 LOW/INFO 均为记录性备注(守卫保护边界、注释可再补半句「subpath 从不读 package.json」的机制说明),不阻塞。
