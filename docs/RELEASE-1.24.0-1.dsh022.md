# RELEASE 1.24.0-1.dsh022 —— 发布命令清单（待用户执行）

状态（2026-12-03）：发布面已就绪待发布。发布前本地门 8/8 全绿与发布字节候选证据见 /tmp/dsh-uat12-evidence/（index.sha 自索引）。本清单步骤顺序即锁定序；每步由用户（凭据持有者）在发布执行日执行；执行完第 ⑨ 步后此处状态句翻「已发布」。

## ① push（HTTPS + gh credential）

```bash
git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:main
```

- origin 保持 SSH 不动；网络抖动加 `-c http.version=HTTP/1.1`（PROJECT:107）；gh 通道 = pfmiles keyring（12-RESEARCH:89）。

## ② CI 七格 first-green 复核

- compat-matrix 七格全绿后，用实测 run 数回填 BUILD.md:16 CI 子句两处「待矩阵实跑回填」注记并单行提交；把该 CI 首绿的 headSha 记为「发布树 sha」供第 ⑦ 步。

## ③ npm 发布

```bash
npm publish --registry https://registry.npmjs.org/
```

- 提示时输入 OTP；publishConfig tag=latest 自动升 latest；字节 = 收盘前最后一次 prepack 的产物。

## ④ 传播窗口

- 回执后约 7 分钟（一次 404 不判红，实测窗口非失败，PROJECT:81）：

```bash
npm view dsh-gsd@1.24.0-1.dsh022 version dist.shasum --registry https://registry.npmjs.org/
```

- 读到才进下一步。

## ⑤ 字节对照（accept-content-comparator 口径）

- registry-tgz tar 级 sha1 == ④的 dist.shasum ∧ 哨兵归一化 diff 0；本地参照 = /tmp/dsh-uat12-evidence/candidate.shas（若发布前重跑过构建，以 publish 同刻树重现取为准）。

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

## ⑩ 里程碑收尾

```bash
git tag milestone-2.1
```

- annotated，沿 v2.0 先例；web/headless 主 profile 升级走「milestone 稳定后另行安装」惯例；均待用户执行。

## 附注

- 0.0.0-stage 未 deprecate（registry PUT E404 史实，latest 不受影响，不阻塞发布，12-RESEARCH:88）。
- 唯一通道纪律：registry 读写一律显式 --registry、push 一律显式 HTTPS + gh credential（Key Decision 9）。
- OTP 由用户终端输入、零凭据入仓入 transcript。
