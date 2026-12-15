---
phase: 15-release-close-out
plan: 02
subsystem: release
status: complete
completed: 2026-12-15
actuals: { tokens: 21000, tasks: 3, commits: 1 }
key-files:
  modified: []
  created: [.planning/phases/15-release-close-out/15-02-PREPUBLISH-HANDOFF.md, .planning/phases/15-release-close-out/15-02-SUMMARY.md]
requirements-completed: [PUB-02]
---

# Phase 15 Plan 02: 发布面（npm publish + GitHub Release）Summary

**本 plan 因 OTP 断点按 plan 设计拆为三段承办：执行者前置腿（Task 1/2，停驻 CHECKPOINT）→ 用户凭据持有者执行 publish（2026-12-15）→ lead 链发布后腿（回读核对/三腿对照/Release/记账）。三段合计全部完成，本 SUMMARY 是 #2648 完成记录补写。**

## 一、前置腿（phase15-exec2 执行，commit 7dbd5d6 的 HANDOFF）
- CI sentinel 现场读回：run 49315598497 @8653db7 completed success、七格全 success（含回归格 0.2.2-rc.5×1.24.0）→ CI_GREEN_SHA=8653db7。
- 纯性守卫三断言 PASS（12-purity-guard.log）：CI_GREEN_SHA 是 HEAD 祖先；差集全豁免面（仅 15-01-SUMMARY/15-VERIFICATION 文档）；porcelain 非 .planning 空；三旁路 env 未设。首跑如实红（证据回写器反引号触 >14 重定向）已核销重跑 PASS——守卫可见漂移。
- dry-run PASS（13-dry-run.log）：exit 0、gates all passed (A/B/C)、77 trees、73 total、tests 102/95/0/7、total files 1002、+ dsh-gsd@1.25.0-1；守卫时 HEAD=935de16，HANDOFF 提交后 HEAD=7dbd5d6。npm view 现场零泄漏（versions 恰 4、latest=1.24.0-1.dsh022、无 1.25.0-1）。

## 二、发布执行（用户凭据持有者终端，2026-12-15；OTP 由用户输入，机器零代输）
- `npm publish --registry https://registry.npmjs.org/` → `+ dsh-gsd@1.25.0-1`（回执贴回记档）。
- 三腿口径交代：腿1=candidate.shas（c1818d3a…/0f95fb21…），腿2=dry-run 清单 1002，腿3=registry tgz；registry tgz 字节级 sha1==dist.shasum、内容清单 leg2==leg3 cmp IDENTICAL（构建 nonce 使 candidate 与 registry tgz 逐字节不同——v2.1 accept-content-comparator 口径延续，见偏差①）。

## 三、发布后腿（lead + verifier 链执行）
- registry 回读（传播窗重试）：latest=1.25.0-1、versions 5、dist.shasum=e11505c0d68564c2060515e7fa033119fb165730、integrity=sha512-e6k2r69…、fileCount=1002、gitHead=7dbd5d6；下载 tgz sha1 现场复算逐字节 == dist.shasum。
- 解包审计：1002 文件、top-level 15、VERSION=1.25.0、pkg.version=1.25.0-1、skills 73；build/ 与 NOTICES 均按 npm files 白名单不进包（与 1.24.0-1.dsh022 旧包同形态，pack-contents ① ② 断言）。
- GitHub Release：`gh release create 1.25.0-1 --target 8653db7feb320d7aacb9a3b92d4ac54dd53d0a9a`（标题=纯版本号、双语中文在前 Added/Changed/Fixed）→ 回读 isDraft=false/isPrerelease=false/publishedAt 2026-12-15T03:04:45Z；tag 1.25.0-1→8653db7 由 gh 自动建。
- 零动作面记账：旧版本不 deprecate（用户裁定恒适用）；dshmarket 无 PR（版本无关裁定）。

## 四、偏差与记账
1. 字节门按 v2.1 裁定口径：判据=registry tgz sha1==dist.shasum ∧ leg2==leg3 内容清单恒等 ∧ fileCount 1002——逐字节等值对每次构建随机 nonce 按构造不可达，不做为判据。
2. 本波 SUMMARY 因 OTP 断点三段式承办，原由执行者单波落盘改为 lead 补写（#2648 完成记录，不改变任何执行事实）。
3. 证据：/tmp/gsd15-evidence/{11-ci-green.log,12-purity-guard.log,13-dry-run.log,12-pre-publish-evidence.md,registry/view.json,registry/leg3-files.txt,release-notes-1.25.0-1.md}；HANDOFF 全录于 15-02-PREPUBLISH-HANDOFF.md。
