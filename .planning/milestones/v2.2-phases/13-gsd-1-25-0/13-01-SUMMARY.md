# Phase 13 Plan 01: UPG-01 差异清点成文 Summary

canonical 双解包 diff -rq 一次打穿:403 行现场(378 differ + 25 Only-in,零删除面)、skills 72→73、双哈希==registry 回执、13-DIFFS 逐行 tier 表落盘。

## 实测数(证据全在 /tmp/gsd13-evidence/)

HEAD sha:
3f0bf9974b0105930988cb9052386d033a25e0a5

- double-hash(现场): sha1 = `8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937`, sha512(base64) = `m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ==`;与 `npm view … --registry=https://registry.npmjs.org/` 现场重查回执逐字节一致(13-01-registry.out,渠道显式)。
- diff 现场(13-01-diff.txt): 403 行 = 378 `Files differ` + 25 `Only in up125`;`Only in up124` == 0(1.25.0 零删除面)。
- skills: 72→73(+gsd-autopause、8 份内容变化,13-01-skills-diff.txt)。
- hooks/hooks.json 三处(13-01-hooks-json.diff): clear matcher 组新增;Read|Grep|Bash matcher 扩 3×mcp__lean-ctx;Stop 组 +gsd-pause-hook。
- context-budget.md: `cmp` 逐字节 identical(阈值面零改动)。
- 新 env 全集 comm 差集: 仅 +`SHELL_TOOL_LIB`(零 token 消失,13-01-env-delta.txt)。
- 双解包树 up124/up125 保留在现场目录(供 13-03 context-budget 字节比对)。

## 前置片请求(FLAGGED-2,lead 已批准)

13-02 Task 1 必须先转 run-gates.sh gate C 72→73 四处字面(:16/:81/:95/:96)——build.mjs:449 内嵌透传 run-gates 退出码,73 skills 树下三档构建否则必 exit 2。其余计数旋转仍归 13-03(docs 面行号执行期 grep 清单复核):BUILD.md 15 锚(:10/:14/:23/:29/:38/:40/:42/:140/:141/:149/:162/:166/:178/:179/:202)、README 9 处 72→73(zh :7/:12/:20/:31/:86 + en :112/:117/:125)、locale 描述行、upgrade-surface 72→73、build.mjs 计数注释 4 处(:11/:420/:447/:460)、compat-matrix 七格(:26-:32)+散文(:17-:24)、版本串面(:3 系列)与 tests 锚。

## Relay 13-02(三档成功形态期待)

`fetched @opengsd/gsd-core@1.25.0, copied 77 trees, rewrote paths in N files, injected notes into 73 skills (73 total)` + `gates: all passed (A/B/C)`;N 由 13-02 实测、禁抄 RESEARCH。

## 边界声明

本波零 git 写、零实现文件改动(build.mjs/pins/package/tests/notices/README/BUILD/compat-matrix/gate 脚本零触碰,prohibitions 三条全守);tracked 面仅 13-DIFFS.md 与 13-01-SUMMARY.md 两份 phase 文档;提交由编排器波界后执行;静态推断面与 tier=未实测 面(autopause DSH 行为面、live 会话 7 变更 hook 分发)已在 13-DIFFS 表内显式声明。
