---
phase: 15-release-close-out
plan: 01
subsystem: release
status: complete
duration: 45min
completed: 2026-12-14
actuals: { tokens: 17000, tasks: 3, commits: 0 }
key-files:
  modified: [tests/run-gates.sh, .github/workflows/compat-matrix.yml, BUILD.md]
  created: [.planning/phases/15-release-close-out/15-01-SUMMARY.md]
requirements-completed: [PUB-01]
---

# Phase 15 Plan 01: 发布前取证最薄全链 Summary
**CI 修复片三文件 env 注入(零新注册)+ 门序 ①-⑧ 单程全绿证据册 + 发布字节候选自证(1002 entries/15 top)+ BUILD.md:16 旋转 95/7 回填。**

## 一、修复片实数(11-fix-probes.log 双形态探针单程 PASS)
- run-gates.sh:`EXPECT="${GATE_C_EXPECT_SKILLS:-73}"`、token 恰 3、每文件 1× 循环逐字节未动;默认 73 exit 0 / 注入 72 同树 exit 2「expected 72 skills, found 73」/ fixture72 双向 / 1.24.0 full-fidelity(②档 build exit 0 + gates + 76 trees + 72 total)→ restore 77/73;check-pins --offline exit 0 + `pins: all consistent (line dsh022)`;tests 脏仅 run-gates.sh。
- compat-matrix.yml:「build + gates」步 env 键排 `run:` 之后(⑦ 上一行 if: 门守恒),值 `${{ matrix.gsd == '1.24.0' && '72' || '73' }}`;BUILD.md:87/:111 允入口径同步、:16/:29 零触碰。

## 二、门序 ①-⑧ 结果(gate-order.log)
- 就绪锚:check-pins 绿、pkg 1.25.0-1、latest=1.24.0-1.dsh022、versions 恰 4 且无 1.25.0-1。
- ② 全量 exit 0:tests 102 / pass 95 / fail 0 / skipped 7(与预测 102/95/0/7 逐数吻合)+ `✔ 真实构建`。
- skip 身份逐条(02-skip-identity.txt):7 条全部 DSH_UAT_LIVE 未设档(uat-harness ①②③④⑤⑥⑦),host-gated 4 条因全局宿主 dsh@0.2.2-rc.5 在场全真跑通过;任何 skip 不记 pass。
- ③ build-smoke 2/0/0;④ row-probe exit 0 + `row-probe: all 2 rows load under dsh 0.2.2-rc.5`;⑤ plugin-boot+bridge 5 tests/5 pass/0 fail;⑥ pack-contents 4/4/0;⑦ naming-check: PASS(文法双形态 + 策略层拒绝 hybrid,lead 修订 9babc70;发布门不接线 validateVersion);⑧ prepack 单次 exit 0 + gates + 77 trees + 73 total + fail 0。

## 三、候选自证(唯一字节源 = ⑧ 单次 prepack)
- `/tmp/gsd15-evidence/dsh-gsd-1.25.0-1.tgz`:sha1=`c1818d3ac65a3c02b85ddf04fa339d3732708aea`、sha512=`0f95fb21fbb1dc6fd8ea3fe8a8e36303b6ae85ae21047c73eb2517a2d47ab4359b2a01c9de90a872520854255aedbcb1b476cb9b2fba84777f896b40de3cff1d`(candidate.shas 40/128 = 权威;verify 复跑 prepack 覆盖旧候选,以本值为准);entries=1002、top-level=15;`dry-run-interlock: PASS (1002 paths both sides)`。
- ⑦ profile 六庭全 PASS(07-profile-probe.log):dump gsd/gsd-hooks-bridge 各 1;installed 1.25.0-1;skills 73;gsd-core/VERSION 1.25.0 + runtime-identity 双锚(`@opengsd/gsd-core`,`version":"1.25.0"`);tool-surface 六键+注册函数;hook live probe PostToolUse + GSD config reloaded + runtime: standard。真实 ~/.dsh 指纹 home-before.fp 前/后相等;仓内零 tgz。

## 四、BUILD.md:16 旋转(预测→实测→回填)
- 本地子句 90/9(2026-12-03)→ **95 pass / 7 skip(2026-12-14)**;CI 子句算术同核 91/8 → 95 pass / 7 skip(P=95+0、K=7−0,用 02-skip-identity 分档实数);行首锚与历史注记结构不动。
- 形态三锁:「预期 102」恰 1、`102/102` 同值对恰 1、:16 行首锚在位;rotation+docs-consistency 复跑 exit 0(28/28)。

## 五、纯性守卫 rehearsal + IN-01
- 09-purity-rehearsal.log:CI_GREEN_SHA=本地 HEAD → 守卫①② trivially PASS、守卫③ **如实命中本波未提交三源改并报发布中止**(守卫看得见漂移、非空心绿);15-02 照此接 CI 首绿 sha。
- IN-01 复记:发布门不接线 validateVersion;混合形态 1.25.0-1.dsh022 由 LEGACY_RELEASES 策略层拒绝(version.test:76 同源)。
## 偏差(已报告 lead / 登记 PLAN-CHECK)
1. Task1 头部注释第 4 行改词(plan 字面 4 token vs verify 门恰 3,按 verify 门)。2. BUILD.md:87 改词避让 build-docs-rotation ①「1.24.0 恰 1」。3. ④ 用 `--prefix` 旗标——npm 12 静默忽略 npm_config_prefix 环境形态(实测)。4. ⑦ 按 lead 修订文法/策略双层。5. profile ⑤ 先向判据 home 从 registry 装回声明 peer @deepseek-ai/dsh-tools@0.2.2-rc.5(宿主方言复位;生产 web profile 同层同样由宿主运行时供)。6. 仓内零 tgz 扫描豁免 .build-cache/.gsd-build-tmp(gitignore 第 3/9 行;tracked tgz=0)。

## 证据册
`/tmp/gsd15-evidence/`(47 文件含 index.sha,index.sha 46 行 sha256 自索引):00-ready-state / 01-check-pins / 02-full-suite / 02-skip-identity / 03-build-smoke / 04-row-probe / 05-plugin-boot / 06-pack-contents / 07-profile-probe / 08-prepack / 09-purity-rehearsal / 10-rotation-rerun / 11-fix-probes / candidate.* / dryrun.* / gate-order / home-before.fp / task{1,2,3}-*.sh + verify.out。可 grep/sha256 核可重跑;全部不入 git。

## 15-02 接力
候选字节无缺口;风险面见向 lead 的报告(CI 未跑 → CI_GREEN_SHA 代偿口径;④ --prefix、⑤ peer 复位已固化于可重跑脚本)。

---

*Phase 15-01 · 完成 2026-12-14 · 提交由编排器波界原子执行*
