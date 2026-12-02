#!/usr/bin/env node
// dsh-config-reload.cjs — DSH-dialect hot-reload adapter: the close equivalent
// of the upstream FileChanged config-reload, carried over the PostToolUse
// channel. Fires on PostToolUse `write|edit`; when the edited path is
// `<cwd>/.planning/config.json` it injects a concise config summary as
// additionalContext so the agent picks up config edits without a restart.
//
// Canonical copy maintained at build/assets/dsh-config-reload.cjs in the
// dsh-gsd repo and shipped by build.mjs into the product tree at
// hooks/dsh-config-reload.cjs (that copy is regenerated on every build — this
// file is the only survivable seat; the product copy is never hand-edited).
// Provenance: translated from the Claude Code FileChanged hook
// `hooks/gsd-config-reload.js` of the same project — the basename+resolve
// double guard, the summary row set and the 8s stdin-stall guard are carried
// over in semantics; the payload dialect and the envelope event name differ.
//
// DSH dialect — input: the bridge spawns this adapter and writes one JSON
// payload to stdin:
//   { tool_name, tool_input: { file_path, ... }, tool_response, cwd, session_id }
// `file_path` (tool_input.file_path) is the edited file; `cwd` is the session
// working directory (fallback: this process's cwd). tool_response, tool_name
// and session_id are deliberately not consumed and not validated.
//
// Envelope contract — output, only when the edited path is the planning config
// (or it is and then fails to read/parse), is exactly one JSON line: a
// hookSpecificOutput object whose event name is the 'PostToolUse' string and
// whose additionalContext carries the summary rows.
// The event name is ALWAYS 'PostToolUse': the bridge keeps a hookSpecificOutput
// block only when its hookEventName equals the fired event's name and drops
// the whole block (additionalContext included) otherwise — emitting the
// upstream FileChanged name would silently kill this feature.
//
// Fail-open discipline: every path terminates exit 0 — never exit 2 (the
// bridge's blocking exit code); business output goes to stdout alone, stderr
// stays silent. A config reload must never block the tool call that triggered
// it. Silence (zero stdout bytes) is the common path.
//
// SCI-8: this file sits inside the build's rewrite walk, so it intentionally
// contains no staging-root or home-directory path literal — such a string
// would be rewritten per build and break the two-build byte-equality guard.

'use strict'

// The single top-level require: path helpers. The bounded config reader lives
// in the hooks tree and is loaded lazily below (hooks/package.json is
// {"type":"commonjs"}, so the relative require from this .cjs file is type-safe).
const path = require('node:path')

// Locked env override (test injection only): milliseconds before a stalled
// stdin aborts silently. Default 8s = upstream parity; in-host the bridge's
// registered 5s timeout usually lands first — both are fail-open.
const STDIN_TIMEOUT_ENV = 'GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS'

let input = ''
// stdin stall guard: if stdin never closes, exit 0 silently instead of hanging
// until the bridge kills the process and reports a hook error. The override is
// clamped to a positive 32-bit-signed millisecond count — unset / NaN /
// Infinity / negative / oversized values all fall back to 8000 so Node never
// fires a timer warning onto stderr (the "stderr stays silent" contract).
const rawTimeout = Number(process.env[STDIN_TIMEOUT_ENV])
const stdinTimeout = setTimeout(
  () => process.exit(0),
  Number.isFinite(rawTimeout) && rawTimeout > 0 && rawTimeout <= 2_147_483_647 ? rawTimeout : 8000,
)
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => { input += chunk })
process.stdin.on('end', () => {
  clearTimeout(stdinTimeout)
  try {
    handlePayload(input)
  } catch (e) {
    // Silent fail-open: any throw anywhere (bad payload shape, unexpected
    // error) means zero output, exit 0 — never block the tool call.
    process.exit(0)
  }
})

// Single emit point: the only line carrying the envelope event name. Every
// emitting path (success summary, ENOENT, unparseable JSON) goes through here;
// hookEventName stays 'PostToolUse' on all of them.
function emit(additionalContext) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } }))
  process.exit(0)
}

function handlePayload(raw) {
  // Empty input or a non-JSON payload: silent exit 0.
  const data = JSON.parse(raw)
  // DSH PostToolUse payload shape — only these two fields drive the guard.
  const filePath = data.tool_input?.file_path || ''
  const cwd = data.cwd || process.cwd()

  // Guard 1 (basename): the registry row already filtered write|edit; only a
  // file actually named config.json can be the planning config.
  if (path.basename(filePath) !== 'config.json') {
    process.exit(0)
  }

  // Guard 2 (resolved path): must be `.planning/config.json` under cwd — an
  // unrelated config.json (node_modules/, a subdirectory, another project)
  // must never inject a spurious summary. Both sides resolve on the SAME
  // basis (payload cwd): an absolute file_path is the identity case, a
  // relative file_path is resolved against the session cwd — never against
  // this process's cwd, which can differ under the bridge's spawn. The
  // resolved target is reused by the read below so the reader opens exactly
  // the path the guard validated (never a same-named file elsewhere).
  const expectedPath = path.resolve(cwd, '.planning', 'config.json')
  const targetPath = path.resolve(cwd, filePath)
  if (targetPath !== expectedPath) {
    process.exit(0)
  }

  // Bounded reader, loaded from the sibling hooks tree. MODULE_NOT_FOUND here
  // (unbuilt / repackaged tree) must be a silent exit 0 like every other path.
  let readConfigFileBounded
  try {
    readConfigFileBounded = require('./lib/config-read.js').readConfigFileBounded
  } catch (e) {
    process.exit(0)
  }

  let config
  try {
    const raw = readConfigFileBounded(targetPath, { required: true })
    config = JSON.parse(raw)
  } catch (e) {
    // Locked failure texts, differentiated from the upstream hook on purpose:
    if (e && e.code === 'ENOENT') {
      emit('GSD config reloaded (.planning/config.json updated):\n  config: deleted, falling back to defaults')
    }
    if (e instanceof SyntaxError) {
      emit('GSD config reloaded (.planning/config.json updated):\n  config: could not be parsed')
    }
    // Any other throw (unreadable: ENXIO / EISDIR / EFBIG / EACCES): silent.
    process.exit(0)
  }

  // Summary rows — same row set and formatting as the upstream hook, values
  // filtered with `!== undefined` only (opt-in toggles agents act on).
  const lines = ['GSD config reloaded (.planning/config.json updated):']

  if (config.runtime !== undefined) lines.push(`  runtime: ${config.runtime}`)
  if (config.mode !== undefined) lines.push(`  mode: ${config.mode}`)

  if (config.hooks && typeof config.hooks === 'object') {
    const hookKeys = Object.entries(config.hooks)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')
    if (hookKeys) lines.push(`  hooks: { ${hookKeys} }`)
  }

  if (config.workflow && typeof config.workflow === 'object') {
    const wfKeys = Object.entries(config.workflow)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')
    if (wfKeys) lines.push(`  workflow: { ${wfKeys} }`)
  }

  if (config.models && typeof config.models === 'object') {
    const modelKeys = Object.entries(config.models)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')
    if (modelKeys) lines.push(`  models: { ${modelKeys} }`)
  }

  if (lines.length === 1) {
    // No notable fields rendered — still confirm the reload happened.
    lines.push('  (no notable keys changed)')
  }

  emit(lines.join('\n'))
}
