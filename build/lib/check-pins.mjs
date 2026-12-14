#!/usr/bin/env node
// dsh-gsd check-pins — verify pins.json ⇄ package.json consistency for the
// declared DSH line. build/assets/pins.json is the single truth source of
// version strings for this phase; package.json is the execution truth; this
// script fails closed on any drift between the two.
//
// Usage: node build/lib/check-pins.mjs [--offline] [--registry=<url>]
//
// Exit codes: 0 ok / 1 IO·parse failure / 2 validation failure (gate — blocks
// the matrix: version format, dsh<line> existence, package version, engines.dsh
// === pins dshRange ("*" 全量放行口径), engines.node, three-pin equality, dshRc
// 对标实测备忘一致性, WR-06 matrix.dsh 回溯, registry drift).
import { readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const finish = (code, msg) => {
  if (msg) (code === 0 ? console.log : console.error)(msg)
  process.exit(code)
}

// Parse a plugin version — the single parser, dual form (grammar only, never
// policy; VER-01):
//   new scheme <gsd-ver>-<rev>            → { gsd, rev, line: null }   (1.25.0-1)
//   legacy     <gsd-ver>-<rev>.dsh<line>  → { gsd, rev, line }        (1.20.1-1.dsh022)
// <gsd-ver> is x.y.z (no leading zeros), <rev> is a pure numeric id ≥ 1
// (no leading zeros), <line> is a 3-digit dotless DSH line label.
// Anything else → null.
export function parseVersion(v) {
  if (typeof v !== 'string') return null
  const o = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)\.dsh(\d{3})$/.exec(v)
  if (o) return { gsd: `${o[1]}.${o[2]}.${o[3]}`, rev: Number(o[4]), line: o[5] }
  const n = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)$/.exec(v)
  if (n) return { gsd: `${n[1]}.${n[2]}.${n[3]}`, rev: Number(n[4]), line: null }
  return null
}

// Legacy-form exact-string whitelist = the complete set of legacy scheme
// `## [...]` release headers in CHANGELOG.md. version.test ⑤ machine-cross-
// checks this constant against the CHANGELOG heads: any drift turns the test
// red and forces a same-wave constant update.
export const LEGACY_RELEASES = ['1.20.1-1.dsh022', '1.20.1-2.dsh022', '1.23.0-1.dsh022', '1.24.0-1.dsh022']

// True when v names a published-supportable pair (strategy, not grammar —
// parse=文法/validate=策略): new scheme (line: null) → gsd-ver sits on the
// matrix GSD axis; legacy form → exact-string membership in LEGACY_RELEASES
// (the legacy-release whitelist above). Pure string/table judgment — never
// local semver math, zero IO.
export function validateVersion(v, pins) {
  const p = parseVersion(v)
  if (!p) return false
  if (p.line === null) {
    return Boolean(pins && pins.matrix && Array.isArray(pins.matrix.gsd) && pins.matrix.gsd.includes(p.gsd))
  }
  return LEGACY_RELEASES.includes(v)
}

// VER-02 line resolution — single exit for version→line mapping: legacy form
// resolves its own line label; new scheme resolves the top-level
// pins.currentLine (must be a non-empty string, else null → caller fails
// closed). Pure data judgment, decoupled from main()/finish
// (matrixTraceability 样板).
export function resolveLine(pv, pins) {
  if (pv.line !== null) return pv.line
  const cur = pins && pins.currentLine
  if (typeof cur !== 'string' || cur.trim() === '') return null
  return cur
}

// WR-06(Phase 02 code review 遗留)矩阵轴回溯判定(导出纯函数,不 finish):
// pins.matrix.dsh 每个轴值必须回溯 pins.lines.*.dsh ∪ pins.tested[@deepseek-ai/dsh]
// (D-03 实测备忘全覆盖)——幽灵轴值(多写了/少写了/改名了)在调用方 fail-closed。
// 纯数据判定、与 main()/finish 解耦,单测可注入幽灵轴 pins 负向自测(plugin-boot ② 纪律)。
export function matrixTraceability(pins) {
  const lines = pins && typeof pins === 'object' && pins.lines && typeof pins.lines === 'object' ? pins.lines : {}
  const tested = pins && typeof pins === 'object' && pins.tested &&
    typeof pins.tested === 'object' && Array.isArray(pins.tested['@deepseek-ai/dsh'])
    ? pins.tested['@deepseek-ai/dsh'] : []
  const known = new Set()
  for (const line of Object.values(lines)) {
    if (line && typeof line === 'object' && typeof line.dsh === 'string') known.add(line.dsh)
  }
  for (const v of tested) {
    if (typeof v === 'string') known.add(v)
  }
  const axis = pins && pins.matrix && Array.isArray(pins.matrix.dsh) ? pins.matrix.dsh : []
  const ghosts = axis.filter((v) => !known.has(v))
  return { ok: ghosts.length === 0, ghosts }
}

async function main() {
  const { values } = parseArgs({
    options: {
      offline: { type: 'boolean', default: false },
      registry: { type: 'string', default: 'https://registry.npmjs.org' },
    },
  })

  // (a) pins.json load / JSON.parse failure → exit 1
  const pinsPath = join(root, 'build', 'assets', 'pins.json')
  let pins
  try {
    pins = JSON.parse(await readFile(pinsPath, 'utf8'))
  } catch (e) {
    finish(1, `check-pins: cannot load ${pinsPath} — ${e && e.message ? e.message : e}`)
  }

  // (b) pins schema: lines / matrix present, axis arrays non-empty → exit 2
  const linesOk =
    pins && typeof pins === 'object' && pins.lines && typeof pins.lines === 'object' &&
    Object.keys(pins.lines).length > 0
  const matrixOk =
    pins && pins.matrix && typeof pins.matrix === 'object' &&
    Array.isArray(pins.matrix.dsh) && pins.matrix.dsh.length > 0 &&
    Array.isArray(pins.matrix.gsd) && pins.matrix.gsd.length > 0
  if (!linesOk || !matrixOk) {
    finish(2, 'check-pins: pins.json schema invalid — need non-empty lines and matrix.dsh / matrix.gsd arrays')
  }

  // WR-06 回溯(矩阵轴 ↔ 实测备忘单真值链):matrix.dsh 任一值未出现在
  // pins.lines.*.dsh ∪ pins.tested(@deepseek-ai/dsh) ⇒ 幽灵轴 fail-closed exit 2。
  const trace = matrixTraceability(pins)
  if (!trace.ok) {
    for (const ghost of trace.ghosts) {
      finish(2, `check-pins: matrix.dsh 幽灵轴 — ${ghost} 未回溯 pins.lines.*.dsh 或 pins.tested(@deepseek-ai/dsh)（WR-06）`)
    }
  }

  // package.json (execution truth) — load failure → exit 1 (IO·parse)
  let pkg
  try {
    pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  } catch (e) {
    finish(1, `check-pins: cannot load package.json — ${e && e.message ? e.message : e}`)
  }

  // (c) name/version non-empty valid strings (host preflight fails open on bad
  // manifests — the publish-side counter, Pitfall 4) → exit 2
  if (typeof pkg.name !== 'string' || pkg.name.trim() === '') {
    finish(2, 'check-pins: package.json name missing or not a non-empty string (host preflight fails open on bad manifests)')
  }
  if (typeof pkg.version !== 'string' || pkg.version.trim() === '') {
    finish(2, 'check-pins: package.json version missing or not a non-empty string (host preflight fails open on bad manifests)')
  }

  // (d) version format whitelist → exit 2
  const pv = parseVersion(pkg.version)
  if (!pv) {
    finish(2, `check-pins: invalid version format '${pkg.version}' (must match <gsd-ver>-<rev>.dsh<line> e.g. 1.20.1-1.dsh022, or new-scheme <gsd-ver>-<rev> e.g. 1.25.0-1 — rev is a pure numeric id, line is dotless)`)
  }

  // package version must equal the pins single source (upgrade/rollback =
  // change the version in ONE place — pins.json) → exit 2
  if (typeof pins.version !== 'string' || pins.version.trim() === '') {
    finish(2, 'check-pins: pins.json version key missing or not a non-empty string (single source of the package version)')
  }
  if (pkg.version !== pins.version) {
    finish(2, `check-pins: version mismatch — package.json '${pkg.version}' vs pins.json version '${pins.version}' (upgrade/rollback changes the version in one place)`)
  }

  // (e) version line must exist in pins.json lines → exit 2。旧形态路径不变（自身行标签
  // 直查）；新形态 line:null 走 resolveLine 单一出口 → pins.currentLine（VER-02，
  // 缺失/非 string/空白 → fail-closed exit 2），lines[<key>] 缺失仍走下方 not-present 文案。
  let line
  let lineKey = pv.line
  if (pv.line === null) {
    lineKey = resolveLine(pv, pins)
    if (lineKey === null) {
      finish(2, 'check-pins: pins.json currentLine missing or not a non-empty string (new-scheme line resolution, VER-02)')
    }
    line = pins.lines[lineKey]
  } else {
    line = pins.lines[pv.line]
  }
  if (!line || typeof line !== 'object') {
    finish(2, `check-pins: line dsh${lineKey} not present in pins.json lines (present: ${Object.keys(pins.lines).join(', ')})`)
  }

  // line-level schema: the declared line must carry a non-empty bridge object —
  // three-pin equality (i) and registry sampling (k) anchor on it; a missing /
  // malformed bridge must fail closed, not degenerate to a zero-iteration pass.
  if (!line.bridge || typeof line.bridge !== 'object' || Array.isArray(line.bridge) || Object.keys(line.bridge).length === 0) {
    finish(2, `check-pins: line dsh${lineKey}.bridge missing or not a non-empty object — three-pin equality requires a bridge map`)
  }
  const bridge = line.bridge

  const engines = pkg.engines && typeof pkg.engines === 'object' ? pkg.engines : {}

  // (g) engines.dsh strictly equals pins.lines[line].dshRange → exit 2
  if (engines.dsh !== line.dshRange) {
    finish(2, `check-pins: engines.dsh mismatch — package.json '${engines.dsh ?? '<missing>'}' vs pins.json dsh${lineKey}.dshRange '${line.dshRange}'`)
  }

  // (h) engines.node strictly equals pins.node → exit 2
  if (engines.node !== pins.node) {
    finish(2, `check-pins: engines.node mismatch — package.json '${engines.node ?? '<missing>'}' vs pins.json node '${pins.node}'`)
  }

  // (h2) dshRc:该行「对标实测宿主版本」备忘锚,D-01 全量放行后 lines.*.dshRc 仍是
  // 该 rev 对标实测的单值真值(矩阵备忘格回溯 anchor 之一),必须与 line.dsh 同值;
  // 两者漂移时"这版实测对标哪个 dsh"就没有单一真值了 → exit 2
  const dshRc = line.dshRc
  if (typeof dshRc !== 'string' || dshRc.trim() === '') {
    finish(2, `check-pins: pins.json dsh${lineKey}.dshRc missing or not a non-empty string (对标实测宿主版本备忘,单一真值)`)
  }
  if (dshRc !== line.dsh) {
    finish(2, `check-pins: dshRc mismatch — pins.json dsh${lineKey}.dshRc '${dshRc}' vs dsh${lineKey}.dsh '${line.dsh}' (两者必须同为该行对标实测的宿主版本)`)
  }

  // (h3) D-01 全量放行门禁：行改指后闸门按行读本包 manifest，engines.dsh 的唯一合法
  // 值是朴素 JSON 字符串 "*"（任何其它值——旧的精确窗、workspace 形态、非字符串
  // 回缩——都是自相矛盾或语义回缩）→ 这里对 declared line 硬等 fail-closed，
  // 改策略时先改本断言 → exit 2
  if (line.dshRange !== '*') {
    finish(2, `check-pins: dshRange 回缩 — dsh${lineKey}.dshRange '${line.dshRange}' vs '*' (D-01 全量放行后本仓唯一合法声明是 "*"，收窄声明需先改本断言)`)
  }

  // (i) dependency key set and values strictly equal pins.lines[line].bridge —
  // bidirectional: package.json deps may not out-grow the bridge map → exit 2
  const deps = pkg.dependencies && typeof pkg.dependencies === 'object' ? pkg.dependencies : {}
  const depKeys = Object.keys(deps).sort()
  const bridgeKeys = Object.keys(bridge).sort()
  if (depKeys.join('\u0000') !== bridgeKeys.join('\u0000')) {
    finish(2, `check-pins: dependency key set mismatch — package.json [${depKeys.join(', ')}] vs pins.json bridge [${bridgeKeys.join(', ')}]`)
  }
  for (const [name, pin] of Object.entries(bridge)) {
    if (deps[name] !== pin) {
      finish(2, `check-pins: dependency ${name} mismatch — package.json '${deps[name] ?? '<missing>'}' vs pins.json pin '${pin}'`)
    }
  }

  // (i2) 桥 pin 必须等于 dshRc —— 发布组合确定性(D-06):每个发布的 rev 携带
  // 发布时实测的精确依赖组合,桥依赖必须钉发布时实测的宿主版本;钉到别的版本时
  // 运行时组合与实测组合漂移,而 engines.dsh "*" 看不出这种漂移
  for (const [name, pin] of Object.entries(bridge)) {
    if (pin !== dshRc) {
      finish(2, `check-pins: bridge pin ${name} '${pin}' != dshRc '${dshRc}' (发布组合确定性:桥依赖必须钉发布时实测宿主版本)`)
    }
  }

  // (j) skill-filesystem peer range strictly equals pins.lines[line].peer → exit 2
  // pins.json spells the peer as "<name> <range>"; package.json executes it as
  // key=<name>, value=<range> — the equivalence check composes the same string.
  const peers = pkg.peerDependencies && typeof pkg.peerDependencies === 'object' ? pkg.peerDependencies : {}
  const peerName = '@deepseek-ai/dsh-skill-filesystem'
  const peerRange = peers[peerName]
  if (peerRange === undefined || `${peerName} ${peerRange}` !== line.peer) {
    finish(2, `check-pins: peerDependencies ${peerName} mismatch — package.json '${peerRange ?? '<missing>'}' vs pins.json peer '${line.peer}'`)
  }

  // (k) registry sampling of the two bridge pins (skipped with --offline):
  // spawn failure → exit 1, returned version != pin → exit 2 'registry drift'
  if (!values.offline) {
    for (const [name, pin] of Object.entries(bridge)) {
      const p = spawnSync('npm', ['view', `${name}@${pin}`, 'version', '--json', `--registry=${values.registry}`], { encoding: 'utf8', timeout: 120_000 })
      if (p.error && p.error.code === 'ETIMEDOUT') {
        finish(1, `check-pins: npm view ${name}@${pin} timed out (120s) — retry with --offline or --registry=<url>`)
      }
      if (p.status !== 0) {
        finish(1, `check-pins: npm view ${name}@${pin} failed (exit ${p.status}) — ${(p.stderr || '').trim() || '(no stderr)'}`)
      }
      let got
      try {
        got = JSON.parse((p.stdout || '').trim())
      } catch {
        got = (p.stdout || '').trim()
      }
      // npm --json emits an array of matching versions even for an exact
      // specifier; a plain string is the non-json/edge shape. Both must
      // resolve to exactly the pinned version — anything else is drift.
      const drift = Array.isArray(got)
        ? got.length !== 1 || got[0] !== pin
        : typeof got === 'string' ? got !== pin : true
      if (drift) {
        finish(2, `check-pins: registry drift ${name} expected '${pin}' vs actual '${JSON.stringify(got)}'`)
      }
    }
  }

  console.log(`pins: all consistent (line dsh${lineKey})`)
}

// Side-effect-free import contract: main() runs only when this file IS the
// entry point (tests import the exported parseVersion/validateVersion).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => finish(1, `check-pins: unexpected failure — ${e && e.message ? e.message : e}`))
}
