// dsh-gsd — GSD coding workflow as a DeepSeek Harness bundle.
//
// One cordis application that registers a filesystem skill provider over this
// package's `skills/` directory (reusing DSH's own FileSystemSkillProvider),
// so all 72 `gsd-*` skills appear in the session skill catalog.
//
// The hooks bridge is mounted by the bundle patch as a separate loader row
// (`gsd-hooks-bridge` in cordis.patch.yml) — programmatic ctx.plugin()
// mounting was spike-tested and does not subscribe to session events.
//
// Everything is resolved relative to this package's own directory, so the
// installation is fully portable across DSH_HOME locations and profiles.
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FileSystemSkillProvider } from '@deepseek-ai/dsh-skill-filesystem'

export const inject = ['skills', 'tools']
export const name = 'gsd'

// index.js 就位于包根，`skills/` 是它的同级目录（两者都列在 package.json.files）。
// 因此包根 = 本文件的目录本身；不要再向上一级。
const pluginRoot = dirname(fileURLToPath(import.meta.url))
const skillsDir = join(pluginRoot, 'skills')

export function apply(ctx, config = {}) {
  if (config.skills === false) {
    ctx.logger.info('[dsh-gsd] skills provider disabled by row config')
    return
  }
  let provider
  ctx.skills.registerProvider((control) => {
    provider = new FileSystemSkillProvider(ctx, control, {
      providerName: 'gsd',
      includeDefaultRoots: false,
      customSkillDirs: [skillsDir],
      watch: true,
    })
    return provider
  })
  ctx.effect(function* () {
    yield () => { void provider?.dispose?.() }
  }, 'gsd-skill-provider')
  ctx.logger.info(`[dsh-gsd] skills provider: ${skillsDir}`)

  // Context budget 工具：把 ctx.tokenMeter 的真数字交给 agent（row config 可关）。
  // 动态 import + try/catch 是刻意的：工具依赖宿主的 @deepseek-ai/dsh-tools，若某
  // profile 解析不到它，失败的只能是这个工具，绝不能把 skills 那一行一起拖垮
  // （技能是本 bundle 的核心价值；CTX-03 的"不拖累其它能力"同样适用于加载期）。
  if (config.contextBudget !== false) {
    // 注意 cordis 的 effect 契约：生成器里**只能** yield disposer（yield 一个
    // Promise 会同步抛 `TypeError: Invalid effect`，整个 row 直接挂掉）。所以这里用
    // 普通函数 effect + 一个自管的 async import：失败只降级为 warn，技能不受影响。
    ctx.effect(() => {
      let dispose
      let disposed = false
      import('./context-budget-tool.js')
        .then((mod) => {
          if (disposed) return
          dispose = mod.registerContextBudgetTool(ctx, config.contextBudget ?? {})
          ctx.logger.info('[dsh-gsd] context budget tool: read_context_budget')
        })
        .catch((error) => {
          ctx.logger.warn(`[dsh-gsd] read_context_budget unavailable: ${error && error.message ? error.message : error}`)
        })
      return () => {
        disposed = true
        if (typeof dispose === 'function') dispose()
      }
    }, 'gsd-context-budget-boot')
  }
}
