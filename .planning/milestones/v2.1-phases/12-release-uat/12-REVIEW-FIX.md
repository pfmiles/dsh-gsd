---
phase: 12-release-uat
fixed_at: 2026-12-10T07:47:19Z
review_path: /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/milestones/v2.1-phases/12-release-uat/12-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---
# Phase 12 Review Fix Report

**Iteration:** 1
**Based on:** `12-REVIEW.md`(status: `issues_found`,depth: standard,3 findings,fix_scope: all)
**Fixed:** 3 / 3

## Fixed Issues

### WR-01: 新断言只锁 exports 字面量，icon.svg 的字节有效性（格式/体积）仍零守卫

- **Commit:** `2d4b24c` — `fix(12): WR-01 补 icon.svg 字节层守卫(256 KiB 体积上限 + SVG 头)`
- **Files:** `tests/docs-consistency.test.mjs`
- **Status:** fixed

新断言只锁 exports 字面量、不锁目标文件字节有效性的漂移通道已闭合:在 ⑩ 用例三个 icon 通道断言之后补两层字节守卫——

- `statSync(join(ROOT, pkg.icon)).size <= 256 * 1024`(宿主 `iconOf` 的 statSync 体积上限);
- `assert.match(read(pkg.icon), /^<svg[\s>]/i)`(SVG 文档头格式白名单)。

实现按实际文件自适应:reviewer 片段里的 `join`/`read` 即为文件既有辅助(`node:path` 导入 + 顶部 `read` 助手),仅将 `statSync` 并入既有 `node:fs` 导入行(`import { readdirSync, readFileSync }` → 追加 `statSync`);三个通道(`pkg.icon` / `exports["./icon"]` / `exports["./bridge/icon"]`)已在同用例内被断言同目标,故字节检查共用 `pkg.icon` 路径,不引入冗余文件 IO。未新增任何 `test(` 注册行,⑯ 活体计数不受影响。

### IN-01: ⑩ 用例标题“icon 双通道”未随第三通道更新

- **Commit:** `e8598be` — `fix(12): IN-01 用例标题改正为 icon 三通道并点明通道`
- **Files:** `tests/docs-consistency.test.mjs`
- **Status:** fixed

标题由「icon 双通道」改为「icon 三通道(pkg.icon/./icon/./bridge/icon)」,直接点明通道名,与断言面一致。

### IN-02: bridge 子路径行仅有 icon 通道，`<specifier>/locale/en.json` 无导出（既有状态，非本波引入）

- **Commit:** `be0da64` — `fix(12): IN-02 补 bridge 行 locale 文案通道导出并加第三通道断言`
- **Files:** `package.json`, `tests/docs-consistency.test.mjs`
- **Status:** `fixed: requires human verification`(修改的是发布物 manifest 的导出面语义,非纯静态/文案;建议发布前人工确认)

`package.json` exports 追加 `"./bridge/locale/*.json": "./locale/*.json"`,置于顶层 `"./locale/*.json"` 键之后;目标与顶层 `en.json` 同目录(share-directory,满足宿主 `dictionariesOf` 校验)。在 ⑩ 用例 locale 双语键断言之后增设第三文案通道断言:锁定 `pkg.exports['./bridge/locale/*.json'] === './locale/*.json'`,防该通道 key/value 漂移。

## Skipped Issues

无。3 条 finding 全部修复并原子提交。

## Verification

**验证发生在主 checkout**(本仓 `workflow.use_worktrees = false`,直接在主工作区编辑与提交):

- 每条 finding 的改动均先经 `git diff` 目检(Tier1);
- IN-02: `package.json` 通过 Tier2 JSON 解析(`JSON.parse` 全文件);ESM 测试文件按规则以实际执行(而非 `node -c`)作为解析验证;
- IN-02 通道实存性端到端验证(主 checkout 内、利用包自引用解析):
  `import.meta.resolve('dsh-gsd/bridge/locale/en.json')` → `file:///Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/locale/en.json`,与 `dsh-gsd/locale/en.json` 同目标、同目录,即评审描述中此前报 `ERR_PACKAGE_PATH_NOT_EXPORTED` 的路径现已解通;
- 每次提交后均运行受测文件,最终按实况记录一次:

```
$ node --test --test-concurrency=1 tests/docs-consistency.test.mjs
ℹ tests 23
ℹ pass 23
ℹ fail 0
ℹ skipped 0
ℹ duration_ms 169.87
```

23/23 pass(仅单个受测文件,非套件全跑)。工作区在三条提交后为干净树(仅预存在的未跟踪文件 `docs/GSD-UPGRADE-PLAYBOOK.md`,非本 finding 范围,未触碰)。
