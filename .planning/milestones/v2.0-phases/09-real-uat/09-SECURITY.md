---
phase: "09"
slug: "real-uat"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
block_on: high
created: "2026-12-01"
---

# Phase 09 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> 五威胁模式对照表（09-RESEARCH Security Domain § 威胁模式 ①-⑤）+ T-09 系列注册行 + 残余记录。

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| 本机 → github.com（gh release create / gh pr create / gh api / push） | 传输出去的公开物（Release 页 / fork 分支 PR）此后可被任何第三方读取 | Release 元数据 / PR 分支内容 / tag |
| 本机 → registry.npmjs.org | 不可逆发布面（npm publish / deprecate）；一次发布版本串永久占用 | tarball / dist-tags / deprecate 消息 |
| CHANGELOG dated 条目 → Release notes 文件 → Release 正文 | Release 正文与发布事实（含 UAT 结果）的一致性 = 公开声誉面 | 发布叙事字节 |
| registry 发布字节 → 3091 gsdtest profile | 「换装的是发布字节」必须机器可证，防旧 file: 快照假绿 | dsh-gsd 包字节 / 注入块 marker |
| 上游目录仓库（awesome-dsh-plugin）→ PR 公开面 | PR 描述文案是 v2.0 卖点的唯一版本语义载体（schema 无版本字段） | data/plugins/*.yml 条目 |

---

## Threat Register（五威胁模式对照表）

| Threat ID | 威胁模式 | Category | Component | Severity | Mitigation（现场证据引用） | Status |
|-----------|----------|----------|-----------|----------|---------------------------|--------|
| T-09-01 | ① MITM / 镜像投毒 | Tampering | registry 供链（npm view / pack / host 安装取样；本机默认镜像 npmmirror 只读滞后） | high | 一切 registry 读写显式 `--registry=https://registry.npmjs.org/`；发布字节双 hash 钳制：registry `dist.shasum`（daa515f8…）== 本地 pub-tgz sha1（d9d92516…），`gsdtest publish-bytes check: PASS`（registry-byte-check.txt）；check-pins 在线取样 fail-closed | closed |
| T-09-02 | ② 凭据泄露 | Information disclosure | npm 写面身份 + gh keyring token + OTP/2FA | high | 人类 `npm login` 修 E401、publish/deprecate 两次 EOTP 人类终端执行（09-02 Auth Gates）；证据只存 `whoami-verified.txt` 单行用户名；OTP/令牌零入仓、零入 transcript、零入证据文件；gh 凭据仅 keyring（gh auth git-credential） | closed |
| T-09-03 | ③ file: 快照假绿 | Tampering | 3091 换装面的旧快照冒充发布字节 | high | 发布字节换装证据链五级（09-03）：registry dist.shasum == 本地 sha1 逐字节 ∧ runtime-identity `@opengsd/gsd-core@1.23.0` ∧ 三 skill 注入块 begin/end marker 各 ≥1 ∧ row-probe 两行同包 1.23.0-1.dsh022 ∧ 监听 pid lstart 晚于 add 时刻（install-verify.txt / registry-byte-check.txt） | closed |
| T-09-04 | ④ 静默失效安装（装得上不装哑巴） | Tampering | hooks 行被宿主禁用 / 技能缺注入块 | high | row-probe 两行 all-2-rows-load（mkdtemp-evidence.txt、install-verify.txt）；三 skill（gsd-progress/gsd-execute-phase/gsd-health）注入块 marker grep 各 ≥1；CI 七格 7/7 success（first-green.txt） | closed |
| T-09-05 | ⑤ Release 错位（tag 指到未发布 commit） | Tampering | GitHub Release / tag 指向 | high | `gh release create 1.23.0-1.dsh022 --target 07f522aefe1b4faef83377952a70bcbe0d5ac94e`（PUBLISHED_SHA = npm publish 所发树，无 `-p`/`--prerelease`/`--verify-tag`，tag 由 gh 自动创建）；四字段读回断言：tagName=1.23.0-1.dsh022 / targetCommitish==PUBLISHED_SHA / isPrerelease=false / isDraft=false（release-evidence.txt） | closed |
| T-09-06 | — | Information disclosure | 公开面一经建立不可静默收回（Release/tag 公开、PR 第三方可见） | medium | 公开面只承载已核证事实（CHANGELOG 条目同源正文）；dshmarket PR 可关闭（D-01 唯一可关闭撤回件）已登记；Release 保留但错位风险由 T-09-05 钳制 | closed |
| T-09-SC | — | Tampering | npm/pip/cargo installs（本 plan 威胁模型注册行） | high | 本 plan 零包安装——gh CLI 已在环境表 VERIFIED（2.103.3，scope repo/workflow），无需 legitimacy checkpoint；dshmarket fork clone 只走显式 HTTPS + `gh auth git-credential`（抖动一次降级 HTTP/1.1） | closed |

*Status: open · closed — open threats at or above block_on count toward threats_open（现 0）。*
*Severity: critical > high > medium > low —— Disposition: mitigate / accept / transfer。*

---

## Residual Risk（残余记录，ASVS L1）

| Ref | 残余面 | 处置 |
|-----|--------|------|
| CI 供链钉度 | CI workflow 依赖 `actions/checkout@v7` / `actions/setup-node@v7`（大版本 tag，未逐 commit SHA 钉死） | 按 ASVS L1 记残余（供应链完整性由 workflows 在仓 + GH 平台签名承担；不属本 phase 面，另行裁量钉 SHA） |
| npm 版本不可逆 | 版本串一经发布永久占用，修复只能新 rev + deprecate 引导（D-02 红路径） | 已由发布顺序闸（CI 七格绿 → publish → 传播窗口核读 → Release → PR）缓解，残余为固有注册表语义 |
| 0.0.0-stage stub 条目 | registry 坏 packument 使裸名/@latest 安装在 pnpm 12.x 失败（D-9B 实测） | 已登记转交动议（packument 修复 vs 1.23.0-2 措辞）；README 占位版本警示 + 提示路线在册 |
| 公开面不可静默撤销 | Release/tag 一经创建即外发通知 | undo 有外部噪声（已定性 costly）；PR 为唯一可关闭撤回件 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-01 | 7（T-09-01..06 + T-09-SC） | 7 | 0 | 09-04 |

---

*Phase: 09-real-uat — security contract drafted 2026-12-01（09-04 Task 2；threats_open 0）。*
