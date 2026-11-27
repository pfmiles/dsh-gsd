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
import { registerContextBudgetTool } from './context-budget-tool.js'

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
  if (config.contextBudget !== false) {
    registerContextBudgetTool(ctx, config.contextBudget ?? {})
    ctx.logger.info('[dsh-gsd] context budget tool: read_context_budget')
  }
}
