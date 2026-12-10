---
phase: 12-release-uat
reviewed: 2026-12-10T07:17:32Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - package.json
  - tests/docs-consistency.test.mjs
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 0
status: issues_found
---
# Phase 12: Code Review Report
**Reviewed:** 2026-12-10T07:17:32Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

本轮审查对象为本波仅有的两处改动：`package.json` exports 新增 `"./bridge/icon": "./icon.svg"`（package.json:13），及 `tests/docs-consistency.test.mjs` ⑩ INST-06 用例新增相等断言（tests/docs-consistency.test.mjs:220）。`pkg` 变量来源已确认：`JSON.parse(read('package.json'))`（tests/docs-consistency.test.mjs:31-34），直接锁定磁盘 manifest、每次运行现读现解析，无缓存。

**通道成立性验证（回答“这条新导出是否会让该通道成立”）——逐条对照安装版宿主源码，结论：成立。**
1. 宿主契约：安装版 DSH 0.2.2-rc.5 的 `dsh-app-boot/src/package-meta.ts` 中，子路径 specifier（`dsh-gsd/bridge`）**从不读 package.json**——manifest 分支仅限 package-root（`manifestPath = packageName === specifier ? … : undefined`，package-meta.ts:181）；icon 仅走 `<specifier>/icon` 导出资源解析（iconOf 的 else 分支，package-meta.ts:41-45），解析失败（`ERR_PACKAGE_PATH_NOT_EXPORTED` 等）静默回退默认头像而非回退 package.json（package-meta.ts:82-95）。新导出恰好供给该键，通道语义与 dsh-doc skill `references/host-plugin.md` 的契约（“A subpath plugin … exports `./search/icon`”）完全一致。
2. Node 解析实验：用与本次 package.json 完全一致的 exports 形态在 /tmp 实测，`require.resolve` 与 `import.meta.resolve` 均把 `dsh-gsd/bridge/icon` 解析到包根 `icon.svg`，且 `dsh-gsd/bridge` 自身解析不受新增键影响（最长精确匹配，无模式键冲突）。
3. 图标约束：`icon.svg` 541 B、`file` 判定 SVG、`files` 收录（package.json:46），npm 安装后 realpath 仍留在 package.json name 为 `dsh-gsd` 的包目录内，满足宿主 `iconOf` 的格式白名单/≤256 KiB 体积上限/`assertPackageOwned` 归属三查（package-meta.ts:15-64）。
4. 测试实跑：docs-consistency 23/23 pass（含新断言）、pack-contents 4/4 pass；`git diff` 确认仅两处改动，JSON 语法合法。

**整体评估**：两块改动正确、最小、与宿主契约精确对齐，无 critical。新断言对 key 删除/值漂移两层防得住，目标文件的存在性由 pack-contents ③ 交叉兜底。仍发现 1 个 warning（图标字节有效性零守卫——存在可证伪的全绿漂移模式）与 2 个 info（⑩ 标题未随通道数更新；bridge 行 locale 通道缺导出，属既有状态、非本波引入）。necessity（#4100）已读 necessity-review.md 并按 rubric 检查：本次改动不包含“防御不可能状态”的代码，无适用项（necessity=0）。

## Warnings

### WR-01: 新断言只锁 exports 字面量，icon.svg 的字节有效性（格式/体积）仍零守卫

**File:** `tests/docs-consistency.test.mjs:220`
**Issue:** 新断言只比较字符串 `pkg.exports['./bridge/icon'] === './icon.svg'`，锁住 key/value 两层漂移；但该 guard 的目标通道（插件管理器展示）还依赖「目标文件字节可用」这一层。可证伪：同名覆盖的 `icon.svg` 变成 300 KiB PNG 或损坏字节时，⑩（本行与 :218/:219/:221/:222）照常通过，pack-contents ③ 只断言存在性（照常入库），per-commit 回路全绿而 tarball 静默发出坏图标；宿主端 `iconOf` 随后拒绝该文件（package-meta.ts:46-53：格式白名单 + statSync 体积上限），bridge 行退化为默认头像并带诊断（package-meta.ts:191-195）。这与本仓“每条展示通道都要断言防漂移”的纪律存在一个未覆盖维度。
**Fix:** 在 ⑩ 用例内对导出目标文件补两层静态检查（存在性已由 pack-contents ③ 兜底，此处只补字节层）：
```js
import { statSync } from 'node:fs'   // 并入既有 node:fs 导入行

const bridgeIcon = pkg.exports['./bridge/icon']
assert.ok(bridgeIcon, 'exports["./bridge/icon"] 缺失')
const iconBytes = statSync(join(ROOT, bridgeIcon)).size
assert.ok(iconBytes <= 256 * 1024, `icon.svg 体积 ${iconBytes}B 超宿主上限 256 KiB`)
assert.match(read(bridgeIcon), /^<svg[\s>]/i, 'icon.svg 不是以 <svg 开头的 SVG 文档')
```
（渲染正确性仍属宿主实时校验，静态门只防体积/格式类漂移；`pkg.icon` 与 `exports['./icon']` 同目标，可共用此检查。）

## Info

### IN-01: ⑩ 用例标题“icon 双通道”未随第三通道更新

**File:** `tests/docs-consistency.test.mjs:200`
**Issue:** 用例标题仍写「icon 双通道」，但本波新增 :220 后断言面已是三个 icon 通道（package.json `icon` 字段、`exports["./icon"]`、`exports["./bridge/icon"]`）。标题与断言面漂移，会让后续维护者误判该用例覆盖面。
**Fix:** 标题改为「icon 三通道」或直接点明通道名，如 `（locale 双语键 + icon 三通道（pkg.icon/./icon/./bridge/icon） + files 收录）`。

### IN-02: bridge 子路径行仅有 icon 通道，`<specifier>/locale/en.json` 无导出（既有状态，非本波引入）

**File:** `package.json:10-13`
**Issue:** 宿主 `readPluginMeta` 对子路径 specifier 的文案通道解析 `${specifier}/locale/en.json`（dsh-app-boot `package-meta.ts:179`；实测同形 exports 下 `dsh-gsd/bridge/locale/en.json` 报 `ERR_PACKAGE_PATH_NOT_EXPORTED`）。现有 `"./locale/*.json"` 模式（package.json:10）只匹配顶层 `locale/*`，不覆盖 `bridge/locale/*`，因此 `gsd-hooks-bridge` 行拿不到本地化 title/description（`readPluginMeta` 返回的二者均为 undefined——字典为空时 `localizedText` 返回 fallback=undefined，package-meta.ts:154），插件管理器该行的文案表现退化为技术性回退（UI 层渲染在本机无浏览器控制、未实测）。本波改动只承诺 icon 通道，该缺口属既有状态、不影响 icon 通道判定；仅作完整性提示，是否补档由计划决定。
**Fix**（若计划要求 bridge 行本地化文案）: 追加 `"./bridge/locale/*.json": "./locale/*.json"`（目标文件与顶层 `en.json` 同目录，满足 `dictionariesOf` 的 share-directory 校验），并在 ⑩ 或新用例断言之。

---
_Reviewed: 2026-12-10T07:17:32Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
