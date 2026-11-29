// ctx-budget-probe.mjs — 一次性 profile 的取证探针：在一个 mktemp 出来的 DSH_HOME 里，
// 用 `--patch` 覆盖层把本文件插成一行 cordis 插件，轮询等到 `read_context_budget` 注册
// 完成后，经 `ctx.tools.schemas()`（省略 scope = 全局视图，D-15 的一级证据面）+
// `ctx.tools.get(name)` + 两个真实会话，一次性打出 SC1（工具表 / parameters /
// output.schema / render 是否存在）、SC2（usedPct 与压力/窗口比值一致）、SC3（同一会话
// 非递减 + 重复调用完全相等 + 两会话互不串值）、SC4 / D-08（未播种会话与矛盾阈值都
// 结构化降级而非失败调用）、D-13（compactionRatio 与宿主 config.thresholdRatio 相等）
// 的现场证据。读数驱动的是探针写入的 session 事件，不是模型真实流量（真实流量属
// VER-02 / Phase 9）。
//
// 落点理由（F-04 三行表）：构建产物树（skills/ gsd-core/ hooks/ config/ scripts/）每次
// 构建都被 rm -rf 重建（禁）；$TMPDIR 里的临时文件不可重放（禁）；build/lib/ 是 tracked
// 且永不进安装包（pack-contents 的 FORBIDDEN_PREFIXES 含 build/）的唯一可重放落点，
// 先例是 build/lib/row-probe.mjs。本文件不含任何 test(，因此不触碰 BUILD.md:16 的活体计数。
//
// Usage（宿主进程必须靠 stdin 多活几秒，等工具异步注册完成）：
//   ( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile <p> --patch <probe-patch.yml> --json -
//   <probe-patch.yml> 的 insert 行里 name 用本文件的**绝对路径**（宿主把 isAbsolute(name)
//   转成 file:// URL，实测可行）。
//
// 证据纪律：只用 process.stdout.write（ctx.logger 在出厂组合里只入 buffer，Pitfall 4）；
// 每行以 "CTX7 " 前缀 + 一个空格开头、单行 JSON、无缩进不换行（下游 grep + 逐行
// JSON.parse）；不写任何文件、不 import 任何宿主包（barer checkout 里解析不到）。
//
// Exit codes: 0 六种证据行全部打印完成 / 1 任一证据行失败（CTX7 ERROR + label）。
// （本探针不沿用 row-probe 的 exit(2) 第三档语义。）
export const name = 'ctx-budget-probe'
export const inject = ['tools', 'sessions']

const TICK_MS = 100
const MAX_TICKS = 40 // 40 × 100ms = 4000ms 轮询上限

export function apply(ctx) {
  let errors = 0
  let settled = false

  const print = (tag, value) => process.stdout.write(`${tag} ${JSON.stringify(value)}\n`)

  const finish = () => {
    if (settled) return
    settled = true
    process.stdout.write('CTX7 DONE\n')
    process.exit(errors ? 1 : 0)
  }

  const fail = (label, error) => {
    errors += 1
    print('CTX7 ERROR', { label, message: error && error.message ? error.message : String(error) })
  }

  const getTool = () => ctx.tools.get('read_context_budget')

  // 单行证据：一次真实读数。工具返回的值对象原样打印（含 source / compactionRatio）。
  const read = async (label, session) => {
    const value = await getTool().execute({}, { agent: { session } })
    print('CTX7 READING', { label, sessionId: session.id, value })
    return value
  }

  // 播种助手：request/context 是 log-only 事件（**不得**带 surfaceOp，带了会被拒），
  // 只负责给 contextWindow；assistant/message 是表层事件，第三个参数必须是
  // { surfaceOp: 'append' }（缺了会被拒「surface-eligible and requires a surfaceOp marker」），
  // usage 是 pressureTokens 的「最后赢者」槽位（prompt 侧 = inputTokens + cache 项）。
  const seedRequest = (session, contextWindow) => {
    session.append('request/context', { contextWindow })
  }

  const seedAssistantMessage = (session, usage, turn, step) => {
    session.append('assistant/message', {
      usage,
      message: { role: 'assistant', content: [{ type: 'text', text: 'ok' }] },
      turn,
      step,
    }, { surfaceOp: 'append' })
  }

  const schemasNames = () => ctx.tools.schemas().map((t) => t.name).sort()

  const run = async (def) => {
    let sessionA
    let sessionB
    let a4Value

    const steps = [
      ['TOOLTABLE', async () => {
        print('CTX7 TOOLTABLE', schemasNames())
      }],
      ['TOOLSCHEMA', async () => {
        // schemas() 只白名单 name/description/parameters，output schema 只能从 get() 拿（D-15）。
        print('CTX7 TOOLSCHEMA', {
          name: def.name,
          parameters: def.parameters,
          outputSchema: def.output.schema,
          hasRender: typeof def.output.render === 'function',
        })
      }],
      ['SESSION-SETUP', async () => {
        sessionA = await ctx.sessions.create()
        sessionB = await ctx.sessions.create()
      }],
      ['READING-A1', async () => {
        // 未播种用量 ⇒ 必须结构化降级（SC4 的第一半）。
        await read('A1', sessionA)
      }],
      ['SEED-A2', async () => {
        seedRequest(sessionA, 1000000)
        seedAssistantMessage(sessionA, { inputTokens: 300000, outputTokens: 100 }, 1, 1)
      }],
      ['READING-A2', async () => { await read('A2', sessionA) }],
      ['SEED-A3', async () => {
        seedAssistantMessage(sessionA, { inputTokens: 450000, outputTokens: 100 }, 1, 2)
      }],
      ['READING-A3', async () => { await read('A3', sessionA) }],
      ['READING-A3b', async () => {
        // 不追加任何事件再读一次：与 A3 完全相等是「工具内部无记忆」的关键证据（D-10/D-17）。
        await read('A3b', sessionA)
      }],
      ['SEED-A4', async () => {
        seedAssistantMessage(sessionA, { inputTokens: 520000, outputTokens: 100 }, 1, 3)
      }],
      ['READING-A4', async () => { a4Value = await read('A4', sessionA) }],
      ['READING-B1', async () => {
        // 第二个会话：不同窗口（2M）与不同用量（100k）⇒ 读数各自按自己的 session 算（SC3）。
        seedRequest(sessionB, 2000000)
        seedAssistantMessage(sessionB, { inputTokens: 100000, outputTokens: 10 }, 1, 1)
        await read('B1', sessionB)
      }],
      ['RATIO', async () => {
        // D-13：宿主 compaction 服务公开的 thresholdRatio 与工具返回值现场比对。
        // 防御：非 compaction-basic 后端无 config 字段 ⇒ host 记 null。
        const compaction = ctx.get('compaction')
        const host = compaction && compaction.config && typeof compaction.config.thresholdRatio === 'number'
          ? compaction.config.thresholdRatio
          : null
        print('CTX7 RATIO', {
          host,
          fromTool: a4Value && typeof a4Value.compactionRatio === 'number' ? a4Value.compactionRatio : null,
        })
      }],
      ['BADTHRESHOLDS', async () => {
        // D-08：矛盾阈值必须返回结构化降级（available:false + source:'none' + 固定短语 reason），
        // 而不是一次失败的工具调用（SC4 的第二半）。
        const value = await getTool().execute(
          { noticePct: 90, warnPct: 65, criticalPct: 10 },
          { agent: { session: sessionA } },
        )
        print('CTX7 BADTHRESHOLDS', { value })
      }],
    ]

    for (const [label, fn] of steps) {
      try {
        await fn()
      } catch (error) {
        fail(label, error)
      }
    }
    finish()
  }

  let attempts = 0
  const timer = setInterval(async () => {
    attempts += 1
    let def
    try {
      def = getTool()
    } catch (error) {
      clearInterval(timer)
      fail('POLL', error)
      finish()
      return
    }
    if (!def) {
      if (attempts >= MAX_TICKS) {
        clearInterval(timer)
        fail('POLL', new Error('read_context_budget did not register within 4000ms'))
        finish()
      }
      return
    }
    clearInterval(timer)
    await run(def)
  }, TICK_MS)
}
