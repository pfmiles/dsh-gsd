# RELEASE 1.24.0-1.dsh022 —— 发布命令清单（待用户执行）

状态（2026-12-03）：发布面已就绪待发布。发布前本地门 8/8 全绿与发布字节候选证据见 /tmp/dsh-uat12-evidence/（index.sha 自索引）。本清单步骤顺序即锁定序；每步由用户（凭据持有者）在发布执行日执行；执行完第 ⑨ 步后此处状态句翻「已发布」。

## ① push（HTTPS + gh credential）

```bash
git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:main
```

- origin 保持 SSH 不动；网络抖动加 `-c http.version=HTTP/1.1`（PROJECT:107）；gh 通道 = pfmiles keyring（12-RESEARCH:89）。

## ② CI 七格 first-green 复核

- compat-matrix 七格全绿后，用实测 run 数回填 BUILD.md:16 CI 子句两处「待矩阵实跑回填」注记并单行提交；把该 CI 首绿的 headSha（CI 实跑所针对的那次提交）记为「发布树 sha」供第 ⑦ 步，并如实复制进下方 `CI_GREEN_SHA` 与第 ③ 步发布树纯性守卫、第 ⑦ 步 `--target`（三处同一值）：

```bash
CI_GREEN_SHA=<第 ② 步 CI first-green 的 headSha（compat-matrix run 页读回，40 位）>
```

- 回填单行提交后**随即**以第 ① 步同命令推上远端（先于第 ③ 步 publish；该提交只动 BUILD.md 注记、不入 tgz、不改 CI 面，远端 main 由此始终等于发布树）：

```bash
git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:main
```

## ③ npm 发布

- 发布树纯性守卫（先跑，任一断言不符即中止、不得进入 publish。依据 PROJECT:97「发布字节 = CI-green 树构建产物」；两个豁免面——`.planning/` 记账与 ② 的 BUILD.md 回填——经 files 白名单+build 链核证均不入 tgz，字节零扰动；若守卫红：收起改动 → 重推 → 重取 CI first-green headSha → 重进本步）：

```bash
# ① CI 首绿 sha 必须是当前 HEAD 的祖先（发布树只能建在 CI 实测过的那棵树上；② 的 BUILD.md 回填单行是允许存在的唯一后续提交）：
git merge-base --is-ancestor "$CI_GREEN_SHA" HEAD \
  || { echo 'HEAD 不是 CI 首绿树的后代（树被改写）：发布中止'; exit 1; }
# ② CI first-green → HEAD 之间除两个豁免面外零漂移（任何其他路径变动 = 发布字节不再是 CI 测过的字节）：
git diff --name-only "$CI_GREEN_SHA" HEAD | grep -Ev '^(BUILD\.md|\.planning/)' | grep -q . \
  && { echo 'CI first-green 后出现非豁免源码改动：'; git diff --name-only "$CI_GREEN_SHA" HEAD | grep -Ev '^(BUILD\.md|\.planning/)'; echo '先收起再重推 → 重取 first-green → 重进本步'; exit 1; }
# ③ 工作树未提交面同口径（npm publish 的 prepack 构建的是工作树；.planning 脏面不入 tgz、可容忍，其余脏文件即中止）：
git status --porcelain | grep -Ev '^.. \.planning/' | grep -q . \
  && { echo '工作树含非 .planning 未提交改动：'; git status --porcelain; echo '发布中止'; exit 1; }
echo "发布树纯性守卫 PASS: CI first-green=$CI_GREEN_SHA HEAD=$(git rev-parse HEAD)"
```

```bash
npm publish --registry https://registry.npmjs.org/
```

- 提示时输入 OTP；publishConfig tag=latest 自动升 latest；字节 = 收盘前最后一次 prepack 的产物（即上方守卫确认过的发布树）。

## ④ 传播窗口

- 回执后约 7 分钟（一次 404 不判红，实测窗口非失败，PROJECT:81）：

```bash
npm view dsh-gsd@1.24.0-1.dsh022 version dist.shasum --registry https://registry.npmjs.org/
```

- 读到才进下一步。

## ⑤ 字节对照（accept-content-comparator 口径）

```bash
# 主判式（非重言式）：用发布执行日实时读回的 registry dist.shasum 对**本地候选 tgz**重算 sha1，不等即中止。
# dist.shasum 只描述 registry 那份 tarball，不与本地候选比就是恒真式——防篡改对照全靠这一比，registry 读数=权威外部锚。
EXPECTED=$(npm view dsh-gsd@1.24.0-1.dsh022 dist.shasum --registry https://registry.npmjs.org/)
CANDIDATE=/tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz
ACTUAL=$(shasum -a 1 "$CANDIDATE" | cut -d' ' -f1)
[ "$EXPECTED" = "$ACTUAL" ] || { echo "sha1 mismatch: registry=$EXPECTED vs candidate=$ACTUAL"; exit 1; }
echo "sha1 match: $ACTUAL"
# candidate.shas（sha1+sha512 双行存档）必须与 $CANDIDATE 字节一致（重算对照，与 12-02 取证同口径；两行任一不符即中止）：
FILED1=$(sed -n '1p' /tmp/dsh-uat12-evidence/candidate.shas | cut -d' ' -f1)
FILED512=$(sed -n '2p' /tmp/dsh-uat12-evidence/candidate.shas | cut -d' ' -f1)
[ "$ACTUAL" = "$FILED1" ] || { echo "candidate.shas sha1 line != $CANDIDATE bytes"; exit 1; }
[ "$(shasum -a 512 "$CANDIDATE" | cut -d' ' -f1)" = "$FILED512" ] || { echo "candidate.shas sha512 line != $CANDIDATE bytes"; exit 1; }
echo "candidate.shas 双行与候选 tgz 字节一致"
```

- 本地参照 = /tmp/dsh-uat12-evidence/candidate.shas；若发布前重跑过构建，以 publish 同刻树重现取为准（重跑后仍按「shasum -a 1/-a 512 双行写 candidate.shas」同口径重建，`$CANDIDATE` 指该次产物）。
- 「哨兵归一化 diff 0」是 v2.0 content 三腿之一（registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985），口径与语义见 .planning/milestones/v2.0-phases/09-real-uat/09-VERIFICATION.md:56——整 tar 逐字节因每构建随机 heredoc 哨兵按构造不可达，故它只作 content-level 佐证；本步骤的执行判据 = 上面的 sha1 主判式 + candidate.shas 双行重算。

## ⑥ deprecate 指新版本

```bash
npm deprecate dsh-gsd@1.23.0-1.dsh022 "use dsh-gsd@1.24.0-1.dsh022" --registry https://registry.npmjs.org/
```

- 先证 ④ 新版本可读再执行；输入 OTP。

## ⑦ GitHub Release

```bash
gh release create 1.24.0-1.dsh022 --target <发布树 sha>
```

- 发布树 sha = 第 ② 步 CI 首绿 headSha；tag 由 gh 自动创建、零手工 git tag/push；notes 取 CHANGELOG 1.24.0-1.dsh022 条目。

## ⑧ dshmarket

- v2.0 条目已上线（PR #20286 merged 2026-12-01，merge f165b9b）。v2.1 条目更新 = 新 PR：改 `data/plugins/pfmiles__dsh-gsd.yml` 单文件 description.en/.zh 两行后开新 PR；url/name/category/icon 零改动（12-RESEARCH:90）。

## ⑨ 状态翻转（发布执行日）

- 发布日晚于 2026-12-02 → CHANGELOG 1.24.0-1.dsh022 条目日期改实际执行日并单行提交（0.0.0-stage 警示行不动）；PROJECT/MILESTONES 状态句翻「已发布」、MILESTONES 补 Shipped 行与 Closeout；README 零动作（其版本声明节即终态）。
- 翻转提交落盘后、进入第 ⑩ 步前，以第 ① 步同命令再推一次（不得 origin SSH；远端 main 由此与翻转后状态同步，第 ⑩ 步 milestone tag 的推送与远端解引用均依赖此步先行）：

```bash
git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:main
```

## ⑩ 里程碑收尾

```bash
git tag -a milestone-2.1 -m "Milestone v2.1: FileChanged 补齐与 GSD 1.24.0 追齐"
git -c credential.helper= -c credential.helper='!gh auth git-credential' \
  push https://github.com/pfmiles/dsh-gsd.git refs/tags/milestone-2.1
```

- annotated（`-a` + 消息；裸 `git tag` 造轻量 tag 不符 v2.0 先例），指向归档提交（即第 ⑨ 步翻转提交后的 HEAD）；tag 推送走第 ① 步同一条 HTTPS + gh credential 通道（不得裸 push / origin SSH），且必须在第 ⑨ 步翻转提交推上远端之后——远端须能解引用该 tag；若本地/远端已存在同名 tag，先人工确认后处置，不静默覆盖。web/headless 主 profile 升级走「milestone 稳定后另行安装」惯例；均待用户执行。

## 附注

- 0.0.0-stage 未 deprecate（registry PUT E404 史实，latest 不受影响，不阻塞发布，12-RESEARCH:88）。
- 唯一通道纪律：registry 读写一律显式 --registry、push 一律显式 HTTPS + gh credential（Key Decision 9）。
- OTP 由用户终端输入、零凭据入仓入 transcript。
