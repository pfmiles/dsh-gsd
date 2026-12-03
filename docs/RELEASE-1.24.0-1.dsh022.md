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

## ⑤ 内容对照（accept-content-comparator 三腿主判式，v2.0 已裁定口径）

```bash
# ⑤ 执行判据 = 下方三腿全绿（依据 PROJECT.md:97：发布字节 = CI-green 树构建产物；tar 级
#    逐字节 sha1 对每构建随机 heredoc 哨兵按构造不可达，已移出判据——口径见本步脚注）。
# 腿1 registry 自洽（只证发布物自身一致：下载件 sha1 == dist.shasum，不作防篡改判据）：
EXPECTED=$(npm view dsh-gsd@1.24.0-1.dsh022 dist.shasum --registry https://registry.npmjs.org/)
T=$(mktemp -d)
REG_TGZ=$(npm pack dsh-gsd@1.24.0-1.dsh022 --pack-destination "$T" \
  --registry https://registry.npmjs.org/ | tail -1)
[ "$(shasum -a 1 "$T/$REG_TGZ" | cut -d' ' -f1)" = "$EXPECTED" ] \
  || { echo "registry tgz sha1 != dist.shasum（registry 面自洽性失真）：发布中止"; exit 1; }
echo "腿1 PASS: registry tgz sha1 == dist.shasum（registry 发布物自洽）"
# 腿2 防篡改主判式：对 CI_GREEN_SHA 检出树（第 ② 步记录、第 ③ 步守卫过的发布树）跑同一条
#     prepack 构建链重打包，与 $REG_TGZ 双解包；每构建随机 heredoc 哨兵
#     GSD_[A-Z_]*_END_[0-9a-f]{32} 归一化后逐文件对照、必须 diff 0
#     （配方 = .planning/milestones/v2.0-phases/09-real-uat/09-VERIFICATION.md:56 哨兵归一化）。
P=$(mktemp -d)
git worktree add --detach "$P/tree" "$CI_GREEN_SHA" \
  || { echo 'CI_GREEN_SHA 检出失败：发布中止'; exit 1; }
LOCAL_TGZ=$(cd "$P/tree" && npm pack --pack-destination "$P" \
  --registry https://registry.npmjs.org/ | tail -1) \
  || { echo '本地重打包失败（prepack 构建链未全绿）：发布中止'; exit 1; }
mkdir -p "$P/reg" "$P/local" "$P/regn" "$P/localn"
tar -xzf "$T/$REG_TGZ" -C "$P/reg"
tar -xzf "$P/$LOCAL_TGZ" -C "$P/local"
norm() { sed -E 's/GSD_[A-Z_]*_END_[0-9a-f]{32}/GSD_NONCE/g' "$1"; }
(cd "$P/reg" && find . -type f | sed 's|^\./||' | sort) > "$P/files.reg"
(cd "$P/local" && find . -type f | sed 's|^\./||' | sort) > "$P/files.local"
diff "$P/files.reg" "$P/files.local" >/dev/null \
  || { echo '文件表不同构（registry 包 vs CI-green 重打包）：发布中止'; diff "$P/files.reg" "$P/files.local"; exit 1; }
while IFS= read -r f; do
  mkdir -p "$P/regn/$(dirname "$f")" "$P/localn/$(dirname "$f")"
  norm "$P/reg/$f" > "$P/regn/$f"
  norm "$P/local/$f" > "$P/localn/$f"
done < "$P/files.reg"
diff -r "$P/regn" "$P/localn" >/dev/null \
  || { echo '哨兵归一化 diff 非 0（registry 包 ≠ CI-green 树构建产物）：换包/篡改嫌疑，发布中止'; diff -r "$P/regn" "$P/localn" | head -20; exit 1; }
echo '腿2 PASS: 哨兵归一化 diff 0（registry 包 == CI-green 树构建产物）'
# 腿3 结构同构：entries / top-level 计数与 12-02 存档三方互核
#     （v2.0 先例 = 985 文件；本版 = 990 entries / top-level 15 实测口径）。
LOCAL_ENTRIES=$(tar -tzf "$P/$LOCAL_TGZ" | wc -l | tr -d ' ')
LOCAL_TOP=$(tar -tzf "$P/$LOCAL_TGZ" | awk -F/ '{print $2}' | sort -u | wc -l | tr -d ' ')
REG_ENTRIES=$(tar -tzf "$T/$REG_TGZ" | wc -l | tr -d ' ')
REG_TOP=$(tar -tzf "$T/$REG_TGZ" | awk -F/ '{print $2}' | sort -u | wc -l | tr -d ' ')
[ "$LOCAL_ENTRIES" = 990 ] && [ "$REG_ENTRIES" = 990 ] \
  || { echo "entries 同构 FAIL: local=$LOCAL_ENTRIES reg=$REG_ENTRIES（判据 990）"; exit 1; }
[ "$LOCAL_TOP" = 15 ] && [ "$REG_TOP" = 15 ] \
  || { echo "top-level 同构 FAIL: local=$LOCAL_TOP reg=$REG_TOP（判据 15）"; exit 1; }
grep -qx 'entries=990' /tmp/dsh-uat12-evidence/candidate-stats.txt \
  && grep -qx 'top-level=15' /tmp/dsh-uat12-evidence/candidate-stats.txt \
  && grep -q 'dry-run-interlock: PASS (990 paths both sides)' /tmp/dsh-uat12-evidence/dry-run-interlock.txt \
  || { echo '与 12-02 存档 candidate-stats.txt / dry-run-interlock.txt 互核不符：发布中止'; exit 1; }
echo '腿3 PASS: entries=990 / top-level=15（registry 包 = CI-green 重打包 = 12-02 存档口径）'
git worktree remove "$P/tree" --force
rm -rf "$P" "$T"
```

- 执行判据 = 三腿全绿；任一腿红即中止（此时第 ③ 步已 publish，红即真篡改面，不静默放行；`$P`/`$T` 临时树保留取证）。
- 注（项目裁定，非弱佐证）：哨兵归一化 diff 是本项目人类裁定的 accept-content-comparator 防篡改主判式（裁定与口径见 .planning/milestones/v2.0-phases/09-real-uat/09-VERIFICATION.md:56 与 .planning/PROJECT.md:97——「发布字节 = CI-green 树构建产物 = registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985」，本版计数面 = 990 entries / top-level 15）。tar 级逐字节等值因每构建随机 heredoc 哨兵 nonce 按构造不可达，已移出判据；「重打包后与自身 hash 存档互比」一类同源自洽对照两侧恒真、外锚失效，禁用。构建状态温热时连续重打包可能复用同一 nonce，哨兵归一化对照因此仍是同一条判式、判定不变。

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
