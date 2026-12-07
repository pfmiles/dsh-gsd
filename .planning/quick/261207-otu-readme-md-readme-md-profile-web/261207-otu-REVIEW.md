# Quick Task 261207-otu REVIEW（quick 深度 / 对抗性复查）

- 范围：README.md、docs/dshmarket/README.md、tests/docs-consistency.test.mjs（磁盘当前字节）。
- 方式：D5 无 commit 可 diff → 等价做法 = 三文件工作树 `git diff`（只读）+ 全量不变量扫描 + `node --test` 实跑。
- 结论：**clean**（critical 0 / warning 0 / info 2）。改动面与 quick 任务目标逐字节吻合，守卫强度不减反增。

## 验证证据（全部通过）

| # | 不变量 | 实测结果 |
|---|---|---|
| 1 | README 无裸 `dsh plugin add dsh-gsd`（整行/缩进变体） | 0 行；`grep 'dsh plugin add'` 中无一行缺 `--profile` ✓ |
| 2 | `--profile <name>` 旧占位 = 0 | 三文件各 0 ✓ |
| 3 | README `--profile web` 恰 16 行（zh 8 / en 8） | zh=8（L16/26/39/45/48/74/75/76）、en=8（L135/145/158/164/167/193/194/195），共 16 ✓；dshmarket=1、tests=8 |
| 4 | ⑫ per-half 顶格 2 + 缩进 1 | zh 顶格 L26/L48、缩进 L16；en 顶格 L145/L167、缩进 L135；整文件顶格 4 / 缩进 2，与断言精确一致 ✓ |
| 5 | 细节区 6 处形态一致 | 指定 profile L74/L193、github L75/L194、@version L76/L195，均 `dsh plugin --profile web add …`，行尾反引号闭合、`- ` 列表结构与缩进无破坏 ✓ |
| 6 | dshmarket 安装命令 byte 一致 | docs/dshmarket/README.md:16 与 README 顶格 canonical 逐字节相等（套件实跑断言通过）✓ |
| 7 | ⑫ 两常量定义且被引用、⑫ 内变量全定义 | NAKED_INSTALL / INDENTED_INSTALL 定义于 L298-299，hitsBy/readmeTopHits/readmeIndentHits/marketHits 全部定义后使用 ✓ |
| 8 | 注册行总数仍 23 | `^test(\.(skip\|todo\|only))?\(` 磁盘计数 = 23；runner 报告 `tests 23 / pass 23 / fail 0` ✓ |
| 9 | 无空白/注释损毁 | ` +$|\t` 扫描 0；diff 仅含预期命令字面与 ⑫/头注释的同步措辞，无夹带改动 ✓ |
| 10 | quick 常规扫描 | secrets 0；dangerous（eval/Function/exec/child_process/http）0；debug artifacts（console.log/debugger/TODO/FIXME）0 ✓ |
| 11 | 命令可执行性前提 | 本机 DSH = 0.2.2-rc.5，`dsh plugin --help` 明文支持 `--profile <name>` 置于 args 前 —— `dsh plugin --profile web add dsh-gsd` 形态合法 ✓ |
| 12 | 实跑 | `node --test tests/docs-consistency.test.mjs` → 23/23 pass（0 fail / 0 skip）✓ |

## Findings

### INFO-1 · ⑫ 锚有意不覆盖 remove/行内/细节形态 —— 三行命令只受 `includes('--profile web')` 弱锚
- file：README.md:45（zh 卸载）、README.md:164（en 卸载）、README.md:39/158（行内 > 双命令）、README.md:74-76/193-195（细节三形态）；tests/docs-consistency.test.mjs:293-345
- issue：⑫ byte-lock 只锁「顶格 add 2 行 + 缩进 add 1 行」两种整行字面；`dsh plugin --profile web remove dsh-gsd`（L45/164）、行内 github 形态与细节三形态未被整行锚定。若未来某次编辑把 remove 行的 `--profile web` 删掉，套件仍绿 —— 一条静默漂移通道存在。
- fix：可选加固（非本任务 blocking）：把 `dsh plugin --profile web remove dsh-gsd` 纳为 per-half 整行锚（zh/en 各 1，与 add 同把）。当前设计是注释明示的取舍（“github: / 钉版形态不参与本锚”），且守卫面相对任务前不减反增（升级块顶格由 0 变 1 锚、per-half 顶格由 1 变 2），维持 info 级。

### INFO-2 · 仓内仍有 2 处 `--profile <name>` 占位字面（在 planning 历史文档，非安装文档）
- file：SPIKE.md:8、PLAN.md:5
- issue：全仓 grep 中 `--profile <name>` 占位剩 2 处，均为 planning 阶段的历史目标形态记录（“一条命令装完”的设想原文），不属随包安装文档、不在本次三文件与三层守卫（⑤ 只扫 README/BUILD 的 `dsh-gsd@`；⑫ 只锁 README/dshmarket install 行）视野内。另 `.gsd-build-tmp/**/gsd-config` 的 `--profile <name>` 是 `gsd config` 命令自身的 profile 切换参数，与本安装形态语义无关，均非漂移。
- fix：无需修改（历史记录不宜回改）。若要求全仓零占位，可另开 quick 任务在 SPIKE/PLAN 标注新 canonical 指针；不属于本次任务守卫责任。

## 备注

- CLAUDE.md 在仓库根不存在（glob 零命中），非问题。
- ⑯ 活体计数（BUILD.md 与 tests/*.test.mjs 注册行总数）在实跑中通过，23 条注册与 BUILD.md 声明一致。
