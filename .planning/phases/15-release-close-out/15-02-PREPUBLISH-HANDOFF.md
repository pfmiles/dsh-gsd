---
phase: 15-release-close-out
plan: 02
kind: prepublish-handoff
checkpoint: OTP-USER
---

# 15-02 PRE-PUBLISH HANDOFF —— 停驻【OTP USER CHECKPOINT】(发布未执行)
状态: pre-publish 面全绿,证据坐实;真实 publish / Release / tag / push / transition **零执行**。本文件 = 本波唯一 tracked 增量(随本波原子提交;编排器无需再推)。

## (a) 发布树与 CI
- `CI_GREEN_SHA=8653db7feb320d7aacb9a3b92d4ac54dd53d0a9a`;`RUN_ID=49315598497`;现场读回 status=completed / conclusion=success,七格 jobs conclusion 全 success(含回归格 `(0.2.2-rc.5, 1.24.0, install-ok)`)。证据 11-ci-green.log。
- `HEAD=935de16eb8b991ab57970e99c868673aaf90f9ce` = 8653db7 + 两文档提交(15-VERIFICATION / 15-01-SUMMARY 哈希修正),发布字节零影响;CI_GREEN_SHA 是 HEAD 祖先(守卫①现场过)。

## (b) 证据指针与三腿口径
- /tmp/gsd15-evidence/:`11-ci-green.log`(CI 读回+零动作面旁注)、`12-purity-guard.log`(三断言+三旁路键全 PASS)、`13-dry-run.log`(exit 0 + gates A/B/C + 77 trees + 73 skills + 102/95/0/7 + total files 1002 + `+ dsh-gsd@1.25.0-1`)、`12-purity-guard-first-red.log`(首跑如实红档)、`12-pre-publish-evidence.md`(三腿命令字面+registry 前态锚+零写证明)。
- 腿1 = candidate.shas 权威(sha1 `c1818d3a…` / sha512 `0f95fb21…`,本波 node:crypto 复算自洽);腿2 = dry-run 回执/本地候选面(13-dry-run.log 计数对账 1002=1002=1002);腿3 = 发布后 registry-tgz 回读(命令字面已备,TASK 3 执行)。
- ⚠ 字节面:每构建随机哨兵 nonce ⇒ 本波 dry-run tgz shasum `334d0ff7…` ≠ candidate sha1(**按构造不可达**,v2.1 §⑤ 注已移出逐字节判据);发布后判绿以三腿为准。

## (c) 发布委托 —— 用户发布命令字面(仅用户在终端执行)
请用户(凭据持有者)在自己的终端执行:`npm publish --registry https://registry.npmjs.org/`
出现提示时由**用户输入 OTP**(执行者不代输、不轮询);发布成功后把回执行(形如 `+ dsh-gsd@1.25.0-1`)粘贴回本会话,lead 据以 resume Task 3。

## (d) 发布后 lead 侧验证清单
1. **7 分钟传播窗**:`npm view dsh-gsd@1.25.0-1 version dist.shasum --registry https://registry.npmjs.org/`;一次 404 不判红,60s 间隔最多 ~10 次重试。
2. **registry-tgz 双哈希**:下载件 sha1 == dist.shasum 且 sha1/sha512 双录档;`===candidate.shas` 仅当发布上传候选 tgz 字面时成立(默认 fresh-prepack 发布按构造不可达——待 lead 裁定采纳口径;判绿以三腿硬判式为准,不凑数)。
3. **`npm view dsh-gsd@1.25.0-1 dist` 到场**(version / dist.shasum / dist.tarball + integrity)。
4. **GitHub Release**:`gh release create 1.25.0-1 --target 8653db7feb320d7aacb9a3b92d4ac54dd53d0a9a --title "1.25.0-1" --notes-file /tmp/gsd15-evidence/notes-1.25.0-1.md`;notes 双语中文在前+英文镜像,`### Changed` 四条 bullet 直取 CHANGELOG.md:9-15(dated 2026-12-14,仅 Changed 不设空段);回读 tagName=`1.25.0-1` / isDraft=false / isPrerelease=false / targetCommitish 前缀 8653db7。
5. **零动作面**:旧版不 deprecate、dshmarket 无 PR(只记账不执行)。

## 偏差与风险(待 lead 裁决/知悉)
1. lead 清单(d)「registry-tgz 双哈希 === candidate.shas」与按构造不可达冲突——已按 (d)2 双形态记账,执行面以 15-02-PLAN 三腿为唯一判据。
2. 守卫首跑如实红:证据回写器内反引号误触 shell `>14` 重定向,生成空文件 `14`(0 字节、未跟踪),已核销删除并重跑 PASS;红档在案。
3. 本环境 gsd-tools 无 `query` 动词(头注 :26 为 `commit <msg> [--files] --no-verify`):lead 给的 `gsd_run query commit …` 已按等价面 `gsd_run commit "<msg>" --files <f>` 落账。
4. local origin/main ref=083dacc(陈旧;只记不判,gh 读回为准;本波零 push)。

*停驻: 发布/Release/tag/push/transition 全部未执行;lead 协调用户输 OTP 且确认后可 resume Task 3。*
