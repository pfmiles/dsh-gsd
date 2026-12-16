// tests/docs-consistency.test.mjs — 文档/清单一致性静态防线（per-commit 秒级反馈回路）。
//
// 覆盖 plan 02-02 Task 2 的①-⑦断言面：① VER-04 engines.node ↔ README 双语 Node ≥ 24；
// ② PKG-02 engines.dsh === "*" 且 README 双语含 D-04 无闸声明与实测系列句锚（值读自 pins.tested，
// 08.1-03 重写——旧体 includes(range)/split(range) 在 "*" 下是假绿/荒谬锚，与替代锚同波落地，Pitfall 5）；
// ③ README/BUILD 全部 dsh-gsd@ 示例 parseVersion 双形态合法（README 的 <version> 占位符形态单独放行；
//    13-03 Plan A 起双形态门面：旧 .dsh<line> 形态与新方案无后缀形态均合法）；
// ④ 迁移前旧编码零出现；⑤ refuse-by-design：range/tag 安装规格零出现（占位符形态例外放行）；
// ⑥ Pitfall 7 哨兵（version 已迁新方案且 private 已移除——发布态哨兵，`private` 键必须整键删除）；
// ⑦ allow-version 风险声明双语存在。⑧⑨⑩：CHANGELOG 首条目/小节闭集、许可徽章与致谢、
// INST-06 插件管理器元数据。⑪⑫（G-2）：dshmarket 条目 schema 与 canonical install 串（--profile web）逐字一致性；
// ⑬（R-1）：manifest 六个元数据键的全等守卫。catalog 条目亦走行级正则，不引入 YAML 依赖。
// ⑮（D-10-1）：`--test-concurrency=1` 的三处逐点计数扫描。⑯（05-02）：`BUILD.md:16`
// 的活体套件计数自校验——读「预期 N」与「N/N」两种形态并断言与 `tests/*.test.mjs` 的
// 顶层注册行（`test(` / `test.skip(` / `test.todo(` / `test.only(`）总数相等（该断言
// **包含它自己**，见文件末尾注释；口径残差也在那里说明）。
// ⑰⑱（08）：README 双语上下文预算纪律锚（新口径）+ build.mjs 注入文案锚。
// ⑲⑳（D-04，08.1-03）：README 双语无闸声明锚（engines.dsh "*" 全量放行）+ 实测系列句双语锚
// （发布行 token 派生自 pins.tested——README 表 ↔ pins.tested 的对齐面在 2026-12-02 随
// 「README 不逐版本追踪」决策改为系列句，pins 六值备忘本身仍被锁定）。
// ㉑(08.1-04 gap-closure):MIGRATION ③′/fix-path 双语同口径守卫——MEASURED 机器串两半共扫、dshRange 匹配窗口句按半本旧措辞分扫、双语 ③′/fix-path 正锚成对、DRILL 证据指针钉归档路径(08.1-03 T1 只落 zh 半的回归面,VERIFICATION gap #1;WR-05/06 加固)。
// ㉒㉓ (Phase 11 CFG-05)：README 双语 hooks 差异新口径锚（17 hooks + PostToolUse `write|edit` 通道等效 + 盲区句）与 MIGRATION 双语 FileChanged 等效句锚——旧口径负向按半本字面、新口径正向 per-half，与 wording 同波（D-04）。
// 版本号解析只消费 build/lib/check-pins.mjs 导出（单一真值，02-PATTERNS key_link）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseVersion } from '../build/lib/check-pins.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')

const pkg = JSON.parse(read('package.json'))
const pins = JSON.parse(read('build/assets/pins.json'))
const readme = read('README.md')
const buildMd = read('BUILD.md')
const pkgText = read('package.json')

// README 双语两半：zh 段在前，en 段从第二个 '# dsh-gsd' 标题起。
const firstTitle = readme.indexOf('# dsh-gsd')
const enStart = readme.indexOf('# dsh-gsd', firstTitle + 1)
const readmeZh = readme.slice(0, enStart)
const readmeEn = readme.slice(enStart)
const buildMjs = read('build.mjs')

// 全部 dsh-gsd@ 安装示例捕获（README + BUILD.md）。捕获止于反引号/空白：
// README 的 `dsh-gsd@<version>`。版本号形态为 … 后随全角句号无空格，\S+ 会吞掉整句。
const specCaptures = () => [
  ...readme.matchAll(/dsh-gsd@([^\s`]+)/g),
  ...buildMd.matchAll(/dsh-gsd@([^\s`]+)/g),
]

test('① VER-04：engines.node === ">=24" 且 README 双语两段各自声明 Node ≥ 24', () => {
  assert.equal(pkg.engines.node, '>=24')
  assert.ok(readmeZh.includes('Node ≥ 24'), 'README 中文段缺 Node ≥ 24 声明')
  assert.ok(readmeEn.includes('Node ≥ 24'), 'README 英文段缺 Node ≥ 24 声明')
})

test('② PKG-02：engines.dsh === "*" 且 README 双语含 D-04 无闸声明与实测系列句锚（值读自 pins.tested）', () => {
  assert.equal(pkg.engines.dsh, '*', 'package.json engines.dsh 不再是 "*"（D-01 全量放行）')
  assert.equal(pins.lines['022'].dshRange, '*', 'pins.json lines.022.dshRange 与 engines.dsh 漂移')
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(
      half.includes('无 DSH 版本闸') || half.includes('No DSH version gate'),
      `README ${name} 段缺 D-04 无闸声明句`,
    )
  }
  // 2026-12-02 起 README 不再列逐版本实测建议表（「README 不逐版本追踪」决策）；改为一句系列
  // 实测声明。锚仍从 pins.tested 派生（零硬编码）：断言每个实测值的发布行 token 在双语各自在场。
  const tested = pins.tested['@deepseek-ai/dsh']
  assert.ok(Array.isArray(tested) && tested.length > 0, 'pins.tested(@deepseek-ai/dsh) 为空，无法派生实测系列 token')
  const lineTokens = [...new Set(tested.map((v) => v.replace(/-rc\.\d+$/, '')))]
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    for (const token of lineTokens) {
      assert.ok(
        half.includes(token),
        `README ${name} 段实测系列句缺发布行 token '${token}'（派生自 pins.tested，零硬编码）`,
      )
    }
  }
})

test('③ 示例方案合法性：README/BUILD 全部 dsh-gsd@ 示例可被 parseVersion 拆解（<version> 占位符放行）', () => {
  const caps = specCaptures()
  assert.ok(caps.length > 0, 'README/BUILD 未见任何 dsh-gsd@ 安装示例')
  for (const m of caps) {
    const v = m[1].replace(/[`'"),.;:，。；：]+$/, '')
    if (v.startsWith('<')) {
      // README 细节里的钉版/回退形态刻意不带具体版本号（版本迭代频繁，README 不追踪具体版本）；
      // canonical 占位符只允许 dsh-gsd@<version> 一种形态。
      assert.equal(
        v,
        '<version>',
        `占位符形态漂移：'${m[1]}'（canonical 应为 dsh-gsd@<version>）`,
      )
      continue
    }
    assert.notEqual(
      parseVersion(v),
      null,
      `示例版本 '${m[1]}' 不符合声明版双形态（<gsd-ver>-<rev>.dsh<line> 或新方案 <gsd-ver>-<rev>，行号去点、rev 纯数字）`,
    )
  }
})

test('④ 旧编码哨兵：迁移前版本串在 README/BUILD/package.json 零出现', () => {
  const LEGACY_VERSION = '0.1.0-gsd1.20.1'
  for (const [name, s] of [
    ['README.md', readme],
    ['BUILD.md', buildMd],
    ['package.json', pkgText],
  ]) {
    assert.equal(
      s.indexOf(LEGACY_VERSION),
      -1,
      `${name} 仍含迁移前旧编码 ${LEGACY_VERSION}（docs-consistency 哨兵锁定）`,
    )
  }
})

test('⑤ refuse-by-design 哨兵：无 range/tag 安装规格（捕获组一律精确版本数字开头）', () => {
  for (const m of specCaptures()) {
    assert.match(
      m[1],
      /^(\d|<)/,
      `dsh-gsd@ 后必须以精确版本数字开头（或 '<version>' 占位符形态），实际 '${m[1]}'（range/tag 形态对 prerelease 匹配数为 0）`,
    )
  }
  for (const [name, s] of [
    ['README.md', readme],
    ['BUILD.md', buildMd],
  ]) {
    assert.ok(!s.includes('dsh-gsd@latest'), `${name} 含 'dsh-gsd@latest' 形态`)
  }
})

test('⑥ Pitfall 7 哨兵：发布态——version 已迁新方案且 private 键已移除', () => {
  assert.equal(pkg.version, '1.25.0-1')
  assert.ok(
    !('private' in pkg),
    'package.json 仍有 private 键 ⇒ 发布态未成立（harness 已把这条翻成发布态哨兵；'
      + '要的是整键删除，不是 `"private": false` —— 后者也能发布，但会留下一个多余的产物标记）',
  )
})

test('⑦ allow-version 风险声明双语存在（P2-01 docs 半）', () => {
  assert.ok(readmeZh.includes('allow-version'), 'README 中文段缺 allow-version 风险声明')
  assert.ok(readmeEn.includes('allow-version'), 'README 英文段缺 allow-version 风险声明')
})

// Keep a Changelog 1.1.0 的六个固定小节名：出现闭集外的名字即说明有人在自创结构。
const CHANGELOG_SECTIONS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security']

test('⑧ CHANGELOG 首条目版本与 package.json.version 等值，小节名在六类闭集内', () => {
  const changelog = read('CHANGELOG.md')
  const m = /^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$/m.exec(changelog)
  assert.ok(m, 'CHANGELOG.md 缺少 "## [<version>] - <YYYY-MM-DD>" 形态的首条目')
  assert.equal(m[1], pkg.version, 'CHANGELOG 首条目版本与 package.json.version 漂移')
  assert.equal(m[1], '1.25.0-1')
  const heads = [...changelog.matchAll(/^### (.+)$/gm)].map((x) => x[1].trim())
  const bad = heads.filter((h) => !CHANGELOG_SECTIONS.includes(h))
  assert.deepEqual(bad, [], `CHANGELOG 出现非 Keep a Changelog 小节名: ${bad.join(', ')}`)
  assert.ok(heads.length > 0, 'CHANGELOG 首条目没有任何 ### 小节')
})

test('⑨ 许可徽章与上游致谢可见性（防漂移）', () => {
  // 2026-12-02：DSH 版本徽章与 generated-by HTML 注释已随「README 不追踪具体版本」决策移除；
  // 顶部只保留许可徽章一枚，且必须位于首个 `# dsh-gsd` 标题之前。
  const lines = readme.split('\n')
  const headingIdx = lines.findIndex((l) => /^#\s+dsh-gsd\s*$/.test(l))
  assert.ok(headingIdx >= 0, 'README 缺首个 "# dsh-gsd" 一级标题（徽章位置锚点）')

  const shieldBadges = lines
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => /!\[[^\]]*\]\(https:\/\/img\.shields\.io\//.test(l))
  assert.equal(
    shieldBadges.length, 1,
    `README 应恰有 1 枚 shields.io 徽章（仅许可徽章），实际 ${shieldBadges.length} 枚`
      + `（L${shieldBadges.map((b) => b.i + 1).join('/L')}）——加回版本徽章或新增徽章都算漂移`,
  )

  const below = shieldBadges.filter(({ i }) => i > headingIdx).map(({ i }) => i + 1)
  assert.deepEqual(
    below, [],
    `徽章被移到首个 "# dsh-gsd"（L${headingIdx + 1}）之后：L${below.join('/L')}——顶部可见性丢失`,
  )
  assert.match(shieldBadges[0].l, /\]\(\.\/LICENSE\)/, `唯一徽章应以 ./LICENSE 为链接目标：'${shieldBadges[0].l.trim()}'`)
  assert.match(shieldBadges[0].l, /MIT/, `许可徽章应声明 MIT：'${shieldBadges[0].l.trim()}'`)

  for (const [name, s] of [
    ['zh', readmeZh],
    ['en', readmeEn],
  ]) {
    assert.ok(s.includes('THIRD-PARTY-NOTICES.md'), `README ${name} 段缺 THIRD-PARTY-NOTICES 链接`)
    assert.ok(s.includes('MIT'), `README ${name} 段缺 MIT 声明`)
  }
})

test('⑩ INST-06 插件管理器元数据合规（locale 双语键 + icon 三通道（pkg.icon/./icon/./bridge/icon） + files 收录）', () => {
  // 宿主 schema（dsh-plugin-manager 0.2.2-rc.1）：string 或 { en: string } 联合形态。
  const nonEmptyText = (v) => {
    if (typeof v === 'string') return v.trim().length > 0
    if (v && typeof v === 'object' && typeof v.en === 'string') return v.en.trim().length > 0
    return false
  }
  const metaOf = (file) => JSON.parse(read(file)).meta ?? {}
  const en = metaOf('locale/en.json')
  const zh = metaOf('locale/zh.json')
  for (const [name, meta] of [
    ['en', en],
    ['zh', zh],
  ]) {
    assert.ok(nonEmptyText(meta.title), `locale/${name}.json 的 meta.title 缺失或为空`)
    assert.ok(nonEmptyText(meta.description), `locale/${name}.json 的 meta.description 缺失或为空`)
  }
  assert.deepEqual(en.title, zh.title, 'locale 双语 meta.title 漂移（同一产品名应按语言各自呈现）')
  // 261216-g3h（IN-02 第三文案通道回滚）：宿主 readPluginMeta 对子路径行按
  // `${specifier}/locale/en.json` 解析文案；该导出存在时桥行与主行共用 locale/*.json，
  // 双行同显 "GSD on DSH"。缺此导出 ⇒ readPluginMeta 返回无 title 的行元数据，
  // 插件管理器回落行模块名 dsh-gsd/bridge（presentation.ts title 回落 moduleName）。
  // 目标显示名即 dsh-gsd/bridge——禁止再加回 bridge locale 通道。
  assert.ok(
    !('./bridge/locale/*.json' in pkg.exports),
    'exports 重新出现 "./bridge/locale/*.json"（261216-g3h 已回滚 IN-02 第三文案通道：'
      + '加回会使桥行与主行共用 locale 文案、双行同显 "GSD on DSH"，'
      + '桥行显示名失去 dsh-gsd/bridge 模块名回落）',
  )
  assert.equal(pkg.icon, 'icon.svg', 'package.json icon 未指向包内 icon.svg（INST-06 展示通道）')
  assert.equal(pkg.exports['./icon'], './icon.svg', 'exports["./icon"] 缺失或指向漂移（INST-06 第二通道）')
  assert.equal(pkg.exports['./bridge/icon'], './icon.svg', 'exports["./bridge/icon"] 缺失或指向漂移（INST-06 子路径行展示通道）')
  // icon 字节层守卫（WR-01）：宿主 iconOf 对目标文件有格式白名单 + ≤256 KiB 体积上限，
  // 仅锁 exports 字面量挡不住「同名覆盖成 300 KiB PNG / 损坏字节仍全绿」的漂移。三个通道
  // （pkg.icon / exports["./icon"] / exports["./bridge/icon"]）同目标，共用此检查。
  const iconBytes = statSync(join(ROOT, pkg.icon)).size
  assert.ok(iconBytes <= 256 * 1024, `icon.svg 体积 ${iconBytes}B 超宿主上限 256 KiB（INST-06 字节层）`)
  assert.match(read(pkg.icon), /^<svg[\s>]/i, 'icon.svg 不是以 <svg 开头的 SVG 文档（INST-06 字节层）')
  assert.ok(pkg.files.includes('locale'), 'files 未收录 locale/ ⇒ 宿主静默降级为技术名与英文兜底')
  assert.ok(pkg.files.includes('icon.svg'), 'files 未收录 icon.svg ⇒ 宿主静默降级为默认头像')
})

// ─────────────────────────────────────────────────────────────────────────────
// G-2（PUB-03）与 R-1（PUB-03 npm 元数据面）：03-VALIDATION 的两个 Nyquist 缺口。
// 零 YAML 依赖——catalog 条目走行级正则自检（`js-yaml` 有意不引入）。
// ─────────────────────────────────────────────────────────────────────────────

// catalog 的 23 类闭集（目标仓 schema 的词表；与 03-02 Task 2 的一次性自检同源）。
const DSHMARKET_CATEGORIES = [
  'agi', 'ui', 'usage', 'theme', 'model', 'identity', 'session', 'memory', 'tools', 'wsl',
  'browser', 'vision', 'voice', 'docs', 'skill', 'workflow', 'git', 'notify', 'dev',
  'security', 'remote', 'market', 'fun',
]

const DSHMARKET_ENTRY = 'docs/dshmarket/pfmiles__dsh-gsd.yml'
const DSHMARKET_README = 'docs/dshmarket/README.md'

// 去掉单/双引号包裹（YAML 标量的最小可用子集；不追求完整 YAML 语义）。
const unquote = (s) => {
  const t = s.trim()
  const q = /^(['"])([\s\S]*)\1$/.exec(t)
  return q ? q[2] : t
}

test('⑪ G-2 dshmarket 条目 schema（4 顶层键 / category 闭集 / 双语 description 句末标点）', () => {
  const entry = read(DSHMARKET_ENTRY)

  // 顶层键：恰 4 个且集合/顺序精确——多键（含 `icon`）、少键、键名漂移都红。
  const keys = [...entry.matchAll(/^([A-Za-z][\w-]*):/gm)].map((x) => x[1])
  assert.deepEqual(
    keys,
    ['url', 'name', 'category', 'description'],
    `顶层键应恰为 url/name/category/description 四项，实际 [${keys.join(', ')}]`,
  )
  assert.equal(keys.length, 4, `顶层键数量应恰 4，实际 ${keys.length}`)
  assert.ok(!/^icon:/m.test(entry), 'dshmarket 条目出现 icon 顶层键（目标仓 schema 无此字段，恒为宿主派生）')

  // 标量叶子（行级正则，不经 YAML 解析）。
  const scalar = (k) => {
    const mm = new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(entry)
    assert.ok(mm, `dshmarket 条目缺 ${k} 标量`)
    return unquote(mm[1])
  }
  assert.equal(scalar('url'), 'https://github.com/pfmiles/dsh-gsd', 'url 与目标仓库地址漂移')
  assert.equal(scalar('name'), 'pfmiles/dsh-gsd', 'name 与 slug（pfmiles__dsh-gsd.yml / slugFor(url)）漂移')

  const category = scalar('category')
  assert.equal(category, 'workflow', `category 应为 workflow，实际 '${category}'`)
  assert.ok(
    DSHMARKET_CATEGORIES.includes(category),
    `category '${category}' 不在 23 类闭集内（新类目须先改目标仓 schema）`,
  )
  assert.equal(DSHMARKET_CATEGORIES.length, 23, 'catalog 类目闭集本应是 23 项')

  // description.{en,zh}：非空 + 句末标点（en 用 '.'，zh 用 '。'）。
  const descStart = entry.search(/^description:\s*$/m)
  assert.ok(descStart >= 0, 'dshmarket 条目缺 description: 块')
  const descBody = entry.slice(descStart).split('\n').slice(1).filter((l) => /^\s+\S/.test(l))
  const leaf = (k) => {
    const hit = descBody.map((l) => new RegExp(`^\\s+${k}:\\s*(.+)$`).exec(l)).find(Boolean)
    assert.ok(hit, `description 缺 ${k} 叶子`)
    return unquote(hit[1])
  }
  const en = leaf('en')
  const zh = leaf('zh')
  assert.ok(en.trim().length > 0, 'description.en 为空')
  assert.ok(en.trim().endsWith('.'), `description.en 未以句号结尾：…${en.slice(-24)}`)
  assert.ok(zh.trim().length > 0, 'description.zh 为空')
  assert.ok(zh.trim().endsWith('。'), `description.zh 未以句号结尾：…${zh.slice(-24)}`)
})

test('⑫ G-2 canonical install 串（--profile web）逐字一致（README 两半各 3 行：顶格 2 + 特性区缩进 1 / dshmarket ≥1 行 / byte 相等）', () => {
  // 2026-12-07（quick 261207-otu，D1/D2/D7）：canonical 收敛为 `dsh plugin --profile web add dsh-gsd`
  //（profile 默认 web，与 dshmarket byte 锁同波）。README 两半各 3 处承载：快速开始顶格命令、
  // 升级块顶格命令（升级 = 重跑安装，byte 必然同串）、特性区缩进 2 格块；顶格 2 行 + 缩进 1 行
  // 按整行 byte 锁定。钉版形态在 README 细节区，不参与本锚（GitHub 源码安装形态已从 README 移除）。
  const NAKED_INSTALL = 'dsh plugin --profile web add dsh-gsd'
  const INDENTED_INSTALL = '  dsh plugin --profile web add dsh-gsd'
  const hitsBy = (s, form) => s.split('\n').filter((l) => l === form)
  const readmeTopHits = hitsBy(readme, NAKED_INSTALL)
  const readmeIndentHits = hitsBy(readme, INDENTED_INSTALL)
  const marketHits = hitsBy(read(DSHMARKET_README), NAKED_INSTALL)

  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.equal(
      hitsBy(half, NAKED_INSTALL).length, 2,
      `README ${name} 段的顶格 canonical install 行应恰 2 行（快速开始 + 升级块——升级本就是重跑安装），实际 ${hitsBy(half, NAKED_INSTALL).length} 行`,
    )
    assert.equal(
      hitsBy(half, INDENTED_INSTALL).length, 1,
      `README ${name} 段的特性区缩进裸名 install 行应恰 1 行，实际 ${hitsBy(half, INDENTED_INSTALL).length} 行`,
    )
  }
  assert.equal(
    readmeTopHits.length, 4,
    `README.md 的顶格 canonical install 行应恰 4 行（双半各 2：快速开始 + 升级块），实际 ${readmeTopHits.length} 行`,
  )
  assert.equal(
    readmeIndentHits.length, 2,
    `README.md 的特性区缩进 canonical install 行应恰 2 行（双半各一），实际 ${readmeIndentHits.length} 行`,
  )
  // canonical 形态（带 --profile web）必须双语在场。
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(
      half.includes('--profile web'),
      `README ${name} 段缺 --profile web canonical 形态`,
    )
  }
  assert.ok(
    marketHits.length >= 1,
    `docs/dshmarket/README.md 的 canonical install 整行应 ≥1 行，实际 ${marketHits.length}`,
  )
  // byte 相等：docs 副本必须逐字节等于 README 顶格副本。
  for (const hit of marketHits) {
    assert.equal(
      hit, readmeTopHits[0],
      `docs/dshmarket/README.md 的 canonical install 行与 README 顶格副本不 byte 相等：'${hit}' vs '${readmeTopHits[0]}'`,
    )
  }
  assert.ok(
    !readme.includes('dsh-gsd@latest'),
    "README.md 含 'dsh-gsd@latest'（refuse-by-design：裸名命令不带 tag）",
  )
  // 2026-12 文档改造负哨兵：GitHub 源码树不含载荷，`add github:` 安装形态不得回流 README；
  // docs 副本同理（只禁安装形态，不禁仓库链接等其它 github 字样）。
  assert.ok(
    !readme.includes('add github:'),
    'README.md 重新出现 `add github:…` 安装形态（GitHub 源码树不含载荷，该通道已移除）',
  )
  assert.ok(
    !read(DSHMARKET_README).includes('add github:'),
    'docs/dshmarket/README.md 重新出现 `add github:…` 安装形态（canonical 面只保留裸名 npm 命令）',
  )
})

test('⑬ R-1 manifest 元数据守卫（repository/homepage/bugs/keywords/author/publishConfig）', () => {
  assert.deepEqual(
    pkg.repository,
    { type: 'git', url: 'git+https://github.com/pfmiles/dsh-gsd.git' },
    'package.json repository 漂移（npm 页面的源码链接与 dshmarket 审阅入口依赖它）',
  )
  assert.equal(
    pkg.homepage,
    'https://github.com/pfmiles/dsh-gsd#readme',
    'package.json homepage 漂移',
  )
  assert.deepEqual(
    pkg.bugs,
    { url: 'https://github.com/pfmiles/dsh-gsd/issues' },
    'package.json bugs 漂移',
  )
  assert.deepEqual(
    pkg.keywords,
    ['deepseek', 'harness', 'dsh', 'dsh-plugin', 'gsd', 'skills', 'workflow'],
    'package.json keywords 与 7 项闭集漂移（改词表须同步 Phase 5 的 catalog 检索口径）',
  )
  assert.equal(pkg.keywords.length, 7, `keywords 应恰 7 项，实际 ${pkg.keywords.length}`)
  assert.equal(pkg.author, 'pf_miles', 'package.json author 漂移')
  assert.deepEqual(
    pkg.publishConfig,
    { registry: 'https://registry.npmjs.org/', tag: 'latest' },
    'package.json publishConfig 丢失或漂移：registry 丢了 ⇒ 发布会落到本机默认只读镜像'
      + '（registry.npmmirror.com）而非 npmjs；tag 丢了 ⇒ 本机 npm 12 对 prerelease 版本'
      + '（本包 `1.25.0-1` 就是）在写网络之前硬拒'
      + '（"You must specify a tag using --tag when publishing a prerelease version"）。'
      + '⚠ publishConfig 只治理**发布写入**，`npm view` / registry 通道安装 / `npm deprecate` 都得显式 --registry。',
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// ⑭（Phase 4）：MIGRATION 双语入口 + 迁移文档双语同构守卫（D-08 / D-10 / D-11）。
// 为什么必须围栏感知：`docs/MIGRATION.md` 的 bash 块里有 column-0 的 `# …` 注释
// （真实形态如 `# MIG-GATE…` / `# COEXIST-DRILL…` / `# COEXIST-REAL…` / `# A 阴性对照`；
// 文档里从没有过「行首写步骤编号」那种注释形态），直接 `/^# .+$/gm` 会把它们数成一级标题（naive
// `grep -c '^# '` 的得数远大于真实的 2，且会随新块增长——判据只看围栏外，不要把
// 某个当时的数字写死），这条守卫就会恒红——04-02 的一版临时统计脚本当场把
// zh/en 两半切反。判据是行首三个反引号（代码里写 \x60{3} 以免与本文件的
// Markdown 冲突）：围栏内的一切都不算标题。切片复用 :29-33 的 readmeZh /
// readmeEn，不另算一遍（否则切点会悄悄位移）。
// ─────────────────────────────────────────────────────────────────────────────
const MIGRATION_DOC = 'docs/MIGRATION.md'

test('⑭ MIGRATION 文档本体双语同构守卫 + README 不再携带入口（D-08/D-10/D-11）', () => {
  // 2026-12-02：README 有意不再提脚本安装迁移入口（旧方案知晓面小，门面只讲插件本体）；
  // docs/MIGRATION.md 仍在仓库内供需要者翻阅。负向断言防止入口被无声明加回。
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(
      !half.includes(MIGRATION_DOC),
      `README ${name} 段仍含 ${MIGRATION_DOC} 入口（决策已移除脚本迁移入口，勿恢复）`,
    )
  }

  // 2) 文档本体：先给每行打「是否位于代码围栏内」的标记，再只在围栏外判标题。
  const doc = read(MIGRATION_DOC)
  const raw = doc.split('\n')
  const fenced = []
  let inFence = false
  for (const line of raw) {
    if (/^\s*\x60{3}/.test(line)) { fenced.push(true); inFence = !inFence; continue }
    fenced.push(inFence)
  }
  const outside = (re) => raw.map((l, i) => ({ l, i })).filter((x) => !fenced[x.i] && re.test(x.l))

  // 3) 恰 2 个一级标题 → 以第二个 H1 的行号切两半；视觉分隔行仍须独占一行在场
  //    （不按 `---` 切：代码块里的 YAML 文档分隔符也是独占一行的 `---`）。
  const h1s = outside(/^# /)
  assert.equal(
    h1s.length, 2,
    `docs/MIGRATION.md 应恰有 2 个一级标题（zh/en 各一），实际 ${h1s.length}`
      + '（围栏感知计数：runbook 里行首的 `# MIG-GATE…` / `# COEXIST-REAL…` 是 bash 注释，不是标题）',
  )
  assert.ok(raw.includes('---'), 'docs/MIGRATION.md 缺独占一行的 --- 双语分隔')
  const cut = h1s[1].i
  const halves = { zh: raw.slice(0, cut).join('\n'), en: raw.slice(cut).join('\n') }

  // 4) 两半各恰 3 个 `## `（`^## ` 不会匹配 `### `），对应 D-10 的三节
  const h2s = outside(/^## /)
  const zhH2 = h2s.filter((x) => x.i < cut).length
  const enH2 = h2s.length - zhH2
  assert.equal(
    zhH2, 3,
    `zh 段应有 3 个二级标题（runbook / 差异表 / 症状与修复），实际 ${zhH2}`
      + '——01/03 两轮都栽在「只写一半」',
  )
  assert.equal(
    enH2, 3,
    `en 段应有 3 个二级标题（runbook / 差异表 / 症状与修复），实际 ${enH2}`
      + '——01/03 两轮都栽在「只写一半」',
  )

  // 5) 语言判别：防「把 zh 半复制到 en 半」式假双语
  assert.match(halves.zh, /[\u4e00-\u9fff]/, 'zh 段没有任何中文字符')
  assert.ok(!/[\u4e00-\u9fff]/.test(halves.en), 'en 段含中文字符——双语未真正分半')
})

// ─────────────────────────────────────────────────────────────────────────────
// ⑮（Phase 5 / D-10-1）：`--test-concurrency=1` 三处**逐处**计数扫描。
//
// 为什么不能推断：`tests/build-smoke.test.mjs` 会重写构建树（`skills/` `gsd-core/`
// `hooks/` `config/`），而 node:test 默认按**文件**并发 ⇒ 其余套件在重建中途读到半写的
// 树，`gate C: no SKILL.md under skills/gsd-*` 就是那条假红。而
// `prepack = node build.mjs && node --test …` 且 `npm publish` 会跑 `prepack` ⇒
// 缺 flag 的形态是「人手输完 OTP 之后被一条莫名其妙的失败中止发布」。所以判据必须是
// **三处逐处在位**，不是「套件跑绿了所以 flag 在」——后者正是这条竞争本身。
//
// 三处：`package.json` 的 `prepack`、`package.json` 的 `test`、
// `.github/workflows/compat-matrix.yml` 的完整测试步骤。计数口径**只覆盖这两类载体**
// （`package.json` 的 scripts 值 + 该 workflow 的 `run:` 行），不是全仓 grep：`BUILD.md`
// 的命令示例、`scripts/` 与 `gsd-core/` 产物里的同名字面都不在本断言视野内。所以这里的
// **恰 3** 是「本断言的两个扫描面内恰 3 处」，不是「全仓没有第四处」——新增构建脚本或
// 文档示例不必改这里的计数，新增 lifecycle script / workflow `run:` 步才要同步。
//
// workflow 侧的形态约束（本断言不新增 `run:` 步）：`tests/compat-matrix.test.mjs` 的 ⑦
// 要求每个 `run:` 的上一行是四词 `if:` 门、⑧ 要求 canonical 门行整行锚定 ⇒ 唯一安全的
// 改法是**第 56 行行尾追加 flag**（不改 `run:` 行数、不加行、不引入 `&&` 链）。
// ─────────────────────────────────────────────────────────────────────────────
const CONCURRENCY_FLAG = '--test-concurrency=1'
const COMPAT_WORKFLOW = '.github/workflows/compat-matrix.yml'

test('⑮ D-10-1：`--test-concurrency=1` 三处齐备（package.json ×2 + workflow ×1，计数恰 3）', () => {
  // (a) 两处 lifecycle script 都带 flag，且 prepack 的 build 短路形态没被改坏。
  for (const name of ['prepack', 'test']) {
    assert.ok(
      typeof pkg.scripts[name] === 'string' && pkg.scripts[name].includes(CONCURRENCY_FLAG),
      `package.json scripts.${name} 缺 ${CONCURRENCY_FLAG} ⇒ ${
        name === 'prepack'
          ? '`npm publish` 的 prepack 阶段会与 build-smoke 的重建并发，假红直接中止发布（人手输完 OTP 之后）'
          : '本地判据与 CI 不等价，假红只能在发布时才会暴露'
      }：'${pkg.scripts[name]}'`,
    )
  }
  assert.ok(
    typeof pkg.scripts.prepack === 'string' && pkg.scripts.prepack.startsWith('node build.mjs && '),
    `package.json scripts.prepack 不再以 'node build.mjs && ' 开头 ⇒ build 失败不再短路（gates 会在测试跑完之后才生效）：'${pkg.scripts.prepack}'`,
  )

  // (b) workflow 的每一条含 `node --test` 的 `run:` 行都必须带 flag（零 YAML 依赖，行级正则）。
  const workflow = read(COMPAT_WORKFLOW)
  const runLines = workflow.split('\n').filter((l) => /^\s*run:/.test(l))
  const workflowTestLines = runLines.filter((l) => l.includes('node --test'))
  assert.ok(
    workflowTestLines.length > 0,
    `${COMPAT_WORKFLOW} 里没有任何含 node --test 的 \`run:\` 行——完整测试步骤被删或改写了`,
  )
  for (const l of workflowTestLines) {
    assert.ok(
      l.includes(CONCURRENCY_FLAG),
      `${COMPAT_WORKFLOW} 的完整测试步骤缺 ${CONCURRENCY_FLAG} ⇒ CI 与本地判据不等价，`
        + `且假红会以「偶发」面目出现在 CI 上：'${l.trim()}'`,
    )
  }

  // (c) 计数收口：三处逐一在位，合计恰 3。
  const pkgSites = Object.entries(pkg.scripts).filter(
    ([, v]) => typeof v === 'string' && v.includes('node --test'),
  )
  assert.equal(
    pkgSites.length,
    2,
    `package.json scripts 里含 node --test 的条目应恰 2 个（prepack / test），实际 ${pkgSites.length} 个：[${pkgSites.map(([k]) => k).join(', ')}]`
      + '——多出来的一处意味着有人新增了第四处而没有同步本断言的计数口径',
  )
  assert.equal(
    workflowTestLines.length,
    1,
    `${COMPAT_WORKFLOW} 里含 node --test 的 \`run:\` 行应恰 1 行，实际 ${workflowTestLines.length} 行`
      + '——新增了第四处却没人同步本断言；也说明有人新增了 `run:` 步（会撞 compat-matrix 的 ⑦ 门控形态断言）',
  )
  assert.equal(
    pkgSites.length + workflowTestLines.length,
    3,
    `node --test 的出现次数应**恰 3**（prepack + test + workflow），实际 ${pkgSites.length + workflowTestLines.length}`,
  )
})

// ⑯（05-02 Task 3 / IN-01）：`BUILD.md:16` 是仓内**唯一**的活体套件计数，而过去没有
// 任何断言守它——任何新增用例都会让它静默变旧（`05-PATTERNS` F-04 点名的退化通道）。
// 本条把它变成自校验：从 `BUILD.md` 读「预期 N」与「N/N」两种形态（各自先断言**全文恰
// 1 处**，否则多处匹配会让「取哪一个」变成猜测），再与 `tests/*.test.mjs` 里顶层注册行
// 数之和比较。注册行 = 行首的 `test(` / `test.skip(` / `test.todo(` / `test.only(`——
// 只数 `test(` 时，一个 `test.skip(` 会让 runner 多出一条用例而 BUILD.md 仍是旧数（IN-01）。
//
// ⚠ 残差（不要把它读成 runner 口径）：这是**源码行计数器**，不是 `node --test` 的注册
// 数。会漏掉的形态：行内缩进/嵌套的 `test(`、`t.test(` 子测试、循环或动态注册；会多算
// 的形态：行首 `test(` 的注释字面（当前不存在）。今天 47 条全部是顶行字面量 `test(`，
// 两种口径因此相等；将来引入上述任一形态时本断言会先暴露差异——那时要么把该形态纳入
// 正则，要么显式改写 BUILD.md 的计数口径，别让它继续代言 runner。
// ⚠ 它自己也是一个 `test(`，所以计数**包含它本身**。这是良定义的：扫的是文件文本，不是
// 运行期注册数——落地顺序因此是「先写本条 → 实跑取真实计数 → 把同一个数写回 BUILD.md」。
test('⑯ BUILD.md 的活体套件计数自校验：预期 N 等于 tests/*.test.mjs 的顶层 test( 注册行总数', () => {
  // (a) 形态唯一：`预期 <digits>` 与 `<n>/<n>` 各恰 1 处。
  const declaredHits = [...buildMd.matchAll(/预期\s+(\d+)/g)].map((m) => m[1])
  assert.equal(
    declaredHits.length,
    1,
    `BUILD.md 里「预期 <数字>」的形态应恰 1 处，实际 ${declaredHits.length} 处：[${declaredHits.join(', ')}]`
      + '——多处匹配会让「哪个才是套件计数」变成猜测，本断言随即失效',
  )
  const declared = Number(declaredHits[0])
  const selfPairs = [...buildMd.matchAll(/(\d+)\s*\/\s*(\d+)/g)]
    .filter((m) => m[1] === m[2])
    .map((m) => m[1])
  assert.equal(
    selfPairs.length,
    1,
    `BUILD.md 里「N/N」自配对形态应恰 1 处，实际 ${selfPairs.length} 处：[${selfPairs.join(', ')}]`
      + '——它必须与「预期 N」同源，多处会让读者不知道该信哪一个',
  )
  assert.equal(
    Number(selfPairs[0]),
    declared,
    `BUILD.md 的两处活体计数互相矛盾：「预期 ${declared}」vs「${selfPairs[0]}/${selfPairs[0]}」`,
  )

  // (b) 顶层注册行数之和（glob 是 `tests/*.test.mjs`，只扫顶层文件）。`test.skip(` /
  // `test.todo(` 在 runner 里同样是**一条用例**（进 skipped/todo 汇总，总数照算），
  // `test.only(` 亦然；只数 `test(` 会让这些写法与 BUILD.md:16 脱钩（IN-01）。仍不覆盖
  // 的形态见文件上方「残差」段。
  const REGISTRATION = /^test(?:\.(?:skip|todo|only))?\(/
  const testFiles = readdirSync(join(ROOT, 'tests'))
    .filter((f) => f.endsWith('.test.mjs'))
    .sort()
  const perFile = testFiles.map((f) => ({
    f,
    n: read(`tests/${f}`).split('\n').filter((l) => REGISTRATION.test(l)).length,
  }))
  const actual = perFile.reduce((a, b) => a + b.n, 0)
  assert.equal(
    actual,
    declared,
    `BUILD.md:16 的活体计数已过期：它写 ${declared}，而 tests/*.test.mjs 的实际顶层注册行总数是 ${actual} `
      + `（${perFile.map((x) => `${x.f}=${x.n}`).join(' / ')}）。`
      + '改 BUILD.md:16 或把新增用例数算进去，别让唯一活体计数静默变旧',
  )
})

// ⑱（08-01）：build.mjs 注入文案锚——build.mjs 是 tracked 源码，锚的是「将要被注入的字节」，
// 免去读 gitignored skills/ 产物。静态只读 ⇒ 恒可跑、永不 skip、CI 等价。
test('⑱ build.mjs 注入文案锚：三级表/用户主体/理由句/health 三子项/固定小节/marker 结构', () => {
  // D-03 用户主体：notice、warn 两行各一（恰 2 处）
  const actor = [...buildMjs.matchAll(/由用户开新会话继续/g)]
  assert.equal(actor.length, 2, `「由用户开新会话继续」应恰 2 处（notice/warn 行），实际 ${actor.length}`)
  // D-01 维持现表：五档行按序在场且 advisory only 在场
  const rows = [...buildMjs.matchAll(/\| `(ok|notice|warn|critical|unavailable)` \|/g)].map((m) => m[1])
  assert.deepEqual(rows, ['ok', 'notice', 'warn', 'critical', 'unavailable'], `type table drifted: [${rows.join(', ')}]`)
  assert.ok(buildMjs.includes('advisory only'), 'build.mjs 注入文案缺 advisory only（D-01）')
  // D-02 频次语义仍封在波界/阶段门
  assert.ok(buildMjs.includes('每个波界 / 阶段门'), 'build.mjs 注入文案缺波界/阶段门调用点（D-02）')
  // D-09 理由句 + D-08 限定
  assert.ok(buildMjs.includes('安全余量'), 'critical 行缺安全余量理由（D-09）')
  assert.ok(buildMjs.includes('floor(min(contextWindow*ratio'), 'build.mjs 缺真实触发点公式（D-09）')
  assert.ok(buildMjs.includes('`headroomTokens` 默认 65536'), 'build.mjs 公式句缺 headroomTokens 默认值 65536（D-09）')
  assert.ok(buildMjs.includes('只作参考'), 'build.mjs 注入文案缺 ratio 空间限定（D-08）')
  // D-12 三子项 + D-13 固定小节（三子项全锁——08-IN-02 收口：第三子项「当前会话读数」
  // 之前无独立锚，整行被删测试仍绿）
  assert.ok(buildMjs.includes('## Context self-check'), 'health 注入缺固定小节标题（D-13）')
  for (const k of ['read_context_budget 未注册', 'tokenMeter', '当前会话读数']) {
    assert.ok(buildMjs.includes(k), `health 注入缺三子项关键词: ${k}（D-12）`)
  }
  // D-05 marker 结构 + D-07 报警行仍在
  assert.ok(buildMjs.includes('<!-- gsd:context-budget begin (generated by dsh-gsd build) -->'), '缺 begin marker')
  assert.ok(buildMjs.includes('<!-- gsd:context-budget end -->'), '缺 end marker')
  assert.ok(buildMjs.includes('build: context-budget target skill missing'), '缺 D-07 的 console.error 报警行')
  // D-04 注入文案只中文（负哨兵）：五档「动作」胞以中文字起头——英文只允许 level 值/工具名/字段名，
  // 任何一格漂成英文散文都会让匹配数 < 5 而变红。
  const actionCellStarts = [...buildMjs.matchAll(/\| `(ok|notice|warn|critical|unavailable)` \| [^|]*? \| ([\u4e00-\u9fff])/gu)].map((m) => m[2])
  assert.equal(
    actionCellStarts.length,
    5,
    `五档「动作」胞应以中文字起头（D-04 注入文案只中文），实际匹配 ${actionCellStarts.length} 行：[${actionCellStarts.join(', ')}]`,
  )
  for (const proseHead of ['规则：**advisory only**', '兜底线的诚实口径：', '诊断时在报告里加**固定小节**']) {
    assert.ok(buildMjs.includes(proseHead), `build.mjs 注入散文行缺中文起头字面: ${proseHead}（D-04）`)
  }
})

// ⑰（08-02 改口径，2026-12-02）：原「双层分工 + 42% 例证」细节已随 README 去版本化决策压缩为
// 「纪律不变 + 兜底参考值」句，本锚随之改锚新口径：波界行动阈值三处、兜底分层、advisory only、
// ratio 空间限定。白盒算术不再适用（42% 例证已移除），随例证一并删除。
test('⑰ README 双语上下文预算纪律锚：波界行动 + 兜底分层 + advisory only（新口径）', () => {
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(half.includes('read_context_budget'), `README ${name} 段缺 read_context_budget 工具名`)
    for (const pct of ['≥50%', '≥65%', '≥75%']) {
      assert.ok(half.includes(pct), `README ${name} 段缺波界行动阈值 ${pct}`)
    }
    assert.ok(half.includes('remainingToCompactionPct'), `README ${name} 段缺 remainingToCompactionPct 字段名`)
    assert.ok(
      half.includes('兜底') || half.includes('safety net'),
      `README ${name} 段缺「压缩兜底更后面分层」口径`,
    )
  }
  assert.ok(readmeZh.includes('仅参考'), 'README 中文段缺 ratio 空间限定词')
  assert.ok(readmeEn.includes('reference-only'), 'README 英文段缺 ratio 空间限定词')
  assert.ok(readmeZh.includes('只告知、不硬拦'), 'README 中文段缺 advisory only 口径')
  assert.ok(readmeEn.includes('Advisory only'), 'README 英文段缺 Advisory only 口径')
  assert.ok(readmeZh.includes('真实') && readmeEn.includes('real'), 'README 双语缺「宿主体真实读数」口径句')
})

// ⑲（D-04，08.1-03）：README 双语无闸声明锚——`engines.dsh` `"*"` 全量放行、
// allow-version 不再需要、未实测不保证行为（双语双半循环 + 语言判别，样式同 ⑰）。
test('⑲ D-04 无闸声明双语锚：engines.dsh "*" 全量放行 + allow-version 豁免 + 实测口径', () => {
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(half.includes('`engines.dsh`'), `README ${name} 段缺 engines.dsh 声明（D-04）`)
    assert.ok(half.includes('"*"'), `README ${name} 段缺 \`"*"\` 全量放行字面（D-01 朴素 JSON 字符串形态）`)
    assert.ok(half.includes('allow-version'), `README ${name} 段缺 allow-version 豁免不再需要语句（与 ⑦ 同锚）`)
    assert.ok(
      half.includes('任意 DSH 版本') || half.includes('any DSH version'),
      `README ${name} 段缺「任意 DSH 版本均可安装」全量放行句`,
    )
    assert.ok(
      half.includes('未实测版本不保证') || half.includes('untested versions do not guarantee'),
      `README ${name} 段缺「未实测版本不保证行为」诚实口径句`,
    )
  }
  // 语言判别：两种语言各有自己的无闸声明字面（防「把 zh 半复制到 en 半」式假双语）。
  assert.ok(readmeZh.includes('无 DSH 版本闸'), 'README 中文段缺「无 DSH 版本闸」字面（D-04）')
  assert.ok(readmeEn.includes('No DSH version gate'), 'README 英文段缺「No DSH version gate」字面（D-04）')
})

// ⑳（D-04，2026-12-02 改口径）：逐版本实测建议表已随「README 不逐版本追踪」决策移除（具体版本
// 由 CHANGELOG/Release 追踪）；锚改为「实测系列句」——发布行 token 派生自 pins.tested（零硬编码），
// pins 自身的六值备忘仍被锁定。
test('⑳ D-04 实测系列句双语锚：发布行 token 派生自 pins.tested、六值备忘长度锁定', () => {
  const tested = pins.tested['@deepseek-ai/dsh']
  assert.ok(Array.isArray(tested) && tested.length === 6, 'pins.tested(@deepseek-ai/dsh) 应为 6 值备忘')
  const lineTokens = [...new Set(tested.map((v) => v.replace(/-rc\.\d+$/, '')))]
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    for (const token of lineTokens) {
      assert.ok(
        half.includes(token),
        `README ${name} 段实测系列句缺发布行 token '${token}'（派生自 pins.tested）`,
      )
    }
  }
  // 语言判别：实测系列句各自在场。
  assert.ok(readmeZh.includes('rc 系列实测'), 'README 中文段缺实测系列口径句')
  assert.ok(readmeEn.includes('rc series'), 'README 英文段缺实测系列口径句')
})

// ─────────────────────────────────────────────────────────────────────────────
// ㉑（08.1-04 gap-closure）：MIGRATION ③′/fix-path 双语同口径守卫。
// 08.1-03 T1 只落 zh 半的回归面（VERIFICATION gap #1）：⑭ 已守护结构（H1×2/##×3/围栏感知），
// 本锚守护语义面——MEASURED 前缀机器串两半共扫；dshRange 匹配窗口句按半本旧措辞分扫
// （zh 旧句与 en 旧句字面不同，单字面跨半扫必有一半是空扫）；双语 ③′/fix-path 正锚各自
// 成对；DRILL 证据指针钉在归档路径（旧 .planning/phases/04-… 前缀即红）。按第二个 H1 切
// zh/en 两半（切分思路同 ⑭，不改 ⑭ 本体）。负向断言消息点名哪半残留了哪个字面。
// ─────────────────────────────────────────────────────────────────────────────
test('㉑ MIGRATION ③′/fix-path 双语同口径守卫:两半零逐字禁用文案、零 dshRange 匹配窗口句、双语正锚在场', () => {
  const raw = read(MIGRATION_DOC).split('\n')
  // 围栏感知定位 H1（与 ⑭ 同一算法，避免 bash 块里的行首 `# ` 注释被数成标题）。
  let inFence = false
  const h1Idx = []
  raw.forEach((l, i) => {
    if (/^\s*\x60{3}/.test(l)) { inFence = !inFence; return }
    if (!inFence && /^# /.test(l)) h1Idx.push(i)
  })
  assert.equal(
    h1Idx.length, 2,
    `docs/MIGRATION.md 应恰有 2 个一级标题（⑭ 结构守卫已守护；本锚只复用切点）：实际 ${h1Idx.length}`,
  )
  const halves = {
    zh: raw.slice(0, h1Idx[1]).join('\n'),
    en: raw.slice(h1Idx[1]).join('\n'),
  }

  // (i) 负向按半本字面：MEASURED 机器串两半共扫（旧 ③′ 行两半同源）；
  // dshRange 匹配窗口句按半本旧措辞分扫——zh 旧句「匹配窗口由 `build/assets/pins.json` 的
  // `dshRange` 定义」与 en 旧句 'defined by `dshRange`' 字面不同、不可互相覆盖（仅用 en 字面
  // 扫 zh 是空扫，zh 回归会假绿，WR-05）。任一残留即红（08.1-03 T1 只落 zh 半的回归面）。
  const BANNED = {
    zh: [
      'MEASURED: dsh: disabling profile plugin',
      '匹配窗口由 `build/assets/pins.json` 的 `dshRange` 定义',
    ],
    en: [
      'MEASURED: dsh: disabling profile plugin',
      'defined by `dshRange`',
    ],
  }
  for (const [name, half] of [['zh', halves.zh], ['en', halves.en]]) {
    for (const lit of BANNED[name]) {
      assert.ok(
        !half.includes(lit),
        `MIGRATION ${name} 半仍含禁用字面 '${lit}'（VERIFICATION gap #1 / WR-05 回归面）`,
      )
    }
  }

  // (ii) en 半正锚：③′ 行静默风险告知 + Fix path 第 1 条 `"*"` 口径。
  assert.ok(
    halves.en.includes('the guard may silently fail'),
    'MIGRATION en 半缺静默失效正锚 "the guard may silently fail"（③′ 行 Symptom 格）',
  )
  assert.ok(
    halves.en.includes('no longer defines a matching window'),
    'MIGRATION en 半缺 Fix path 正锚 "no longer defines a matching window"',
  )

  // (iii) zh 半正锚（08.1-03 已落地的镜像源）：③′ 静默失效句 + Fix path 第 1 条与 en 成对。
  assert.ok(
    halves.zh.includes('守卫可能静默失效'),
    'MIGRATION zh 半缺静默失效正锚「守卫可能静默失效」',
  )
  assert.ok(
    halves.zh.includes('本包不再设匹配窗口'),
    'MIGRATION zh 半缺 Fix path 正锚「本包不再设匹配窗口」（mirrors en "no longer defines a matching window"）',
  )

  // (iv) DRILL 证据指针防再断（WR-06）：phase 04 已归档至 .planning/milestones/v1.0-phases/，
  // 两半都指向归档路径、都不含已失效的 phases/04 前缀。
  const STALE_PHASE04 = '.planning/phases/04-migration-coexistence/'
  const ARCHIVED_DRILL = '.planning/milestones/v1.0-phases/04-migration-coexistence/04-DRILL-EVIDENCE.md'
  for (const [name, half] of [['zh', halves.zh], ['en', halves.en]]) {
    assert.ok(
      !half.includes(STALE_PHASE04),
      `MIGRATION ${name} 半仍含已归档的旧相位路径前缀 '${STALE_PHASE04}'（WR-06 回归面）`,
    )
    assert.ok(
      half.includes(ARCHIVED_DRILL),
      `MIGRATION ${name} 半缺 DRILL 证据归档指针 '${ARCHIVED_DRILL}'`,
    )
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// ㉒（Phase 11 CFG-05）：README 双语 hooks 差异新口径锚。旧口径禁语按半本字面
// 负向（zh/en 旧句字面不同、不可互扫——D-04 Pitfall 5；WR-01 追加两条幸存旧字面
// 「16 个守卫/状态 hook」/「16 guard/state hooks」——半改半留死锚防线盲区实证）；
// 新口径正向 per-half：17 hooks、特性段新字面、PostToolUse `write|edit` 通道等效句、
// 盲区句。零硬编码版本号（D-04）。半本切分复用文件顶部的 readmeZh / readmeEn 常量
// （第二个 `# dsh-gsd` H1 切分，勿自造）。断言消息点名「哪半残留哪个字面」。
test('㉒ README 双语 hooks 新口径：旧口径字面零残留、17 hooks/通道等效句/盲区句 per-half', () => {
  // IN-04 迭代 2：盲区句新半句同样按半本互扫——zh 半句禁入 en 半、en 半句禁入 zh 半
  //（半句只许长在本半，漂到对半即半改半留死锚，同 ㉒ 既有 per-half 负向结构）。
  const BANNED = {
    zh: [
      '只有两类事件不触发',
      '16 个 hook',
      '16 个守卫/状态 hook',
      'does not judge whether the write itself succeeded', // en 半句
    ],
    en: [
      'Only two event types do not fire',
      '16 hooks',
      '16 guard/state hooks',
      '不推断写入工具成败', // zh 半句
    ],
  }
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    for (const lit of BANNED[name]) {
      assert.ok(
        !half.includes(lit),
        `README ${name} 半仍含禁用字面 '${lit}'（CFG-05 旧口径或 IN-04 跨界半句泄漏；D-04 Pitfall 5 血缘）`,
      )
    }
  }
  assert.ok(readmeZh.includes('17 个 hook'), 'README zh 半缺新计数正锚「17 个 hook」')
  assert.ok(
    readmeZh.includes('16 个守卫/状态 + 1 个配置热重载,共 17 个 hook'),
    'README zh 半特性段缺 WR-01 新字面「16 个守卫/状态 + 1 个配置热重载,共 17 个 hook」',
  )
  assert.ok(
    readmeZh.includes('经 PostToolUse `write|edit` 通道等效生效'),
    'README zh 半缺通道等效句正锚「经 PostToolUse `write|edit` 通道等效生效」',
  )
  assert.ok(readmeZh.includes('盲区'), 'README zh 半缺盲区句正锚「盲区」')
  assert.ok(
    readmeZh.includes('不推断写入工具成败'),
    'README zh 半缺盲区句新半句正锚「不推断写入工具成败」（IN-04：摘要由文件命中触发、不推写入工具成败）',
  )
  assert.ok(readmeEn.includes('17 hooks'), 'README en 半缺新计数正锚 "17 hooks"')
  assert.ok(
    readmeEn.includes('16 guard/state + 1 config-reload hook, 17 in total'),
    'README en 半特性段缺 WR-01 新字面 "16 guard/state + 1 config-reload hook, 17 in total"',
  )
  assert.ok(
    readmeEn.includes('takes effect equivalently through the PostToolUse `write|edit` channel'),
    'README en 半缺通道等效句正锚 "takes effect equivalently through the PostToolUse `write|edit` channel"',
  )
  assert.ok(readmeEn.includes('Blind spot'), 'README en 半缺盲区句正锚 "Blind spot"')
  assert.ok(
    readmeEn.includes('does not judge whether the write itself succeeded'),
    'README en 半缺盲区句新半句正锚 "does not judge whether the write itself succeeded"（IN-04）',
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// ㉓（Phase 11 CFG-05）：MIGRATION 双语 FileChanged 等效句锚。克隆 ㉑ 的同文件内
// fence-aware H1 切分（zh 半 = 头至第二个 H1，en 半 = 第二个 H1 起，⑭ 已守护结构）；
// 负向按半本旧否定连词（zh「没有 `FileChanged`、也没有」/ en "no `FileChanged`, and no"，
// 字面不同、不可互扫）；正向 per-half：五类宿主事件句前缀逐字在场（五类真相守卫）、
// FileChanged 等效从句、17/14 计数、盲区句。
test('㉓ MIGRATION 双语 FileChanged 等效句口径：旧否定连词零残留、五类句逐字在场、等效从句/17-14 计数/盲区句 per-half', () => {
  const raw = read(MIGRATION_DOC).split('\n')
  let inFence = false
  const h1Idx = []
  raw.forEach((l, i) => {
    if (/^\s*\x60{3}/.test(l)) { inFence = !inFence; return }
    if (!inFence && /^# /.test(l)) h1Idx.push(i)
  })
  assert.equal(
    h1Idx.length, 2,
    `docs/MIGRATION.md 应恰有 2 个一级标题（⑭ 结构守卫已守护；本锚只复用切点）：实际 ${h1Idx.length}`,
  )
  const halves = {
    zh: raw.slice(0, h1Idx[1]).join('\n'),
    en: raw.slice(h1Idx[1]).join('\n'),
  }

  // (i) 负向按半本旧否定连词：zh/en 旧句字面不同，单字面跨半扫必有一半是空扫（WR-05）。
  //     IN-05 追加负向：旧计数口径字面「14 个 matcher」/「14 matchers」（14 是触发组行数，
  //     不是 JSON 里 `matcher` 键数 11——该语句曾让 node -e 复核者误判文档失真）。
  //     IN-04 迭代 2 追加：盲区句新半句按半本互扫（zh 半句禁入 en 半、en 半句禁入 zh 半）。
  const BANNED = {
    zh: [
      '没有 `FileChanged`、也没有',
      '14 个 matcher',
      'does not judge whether the write itself succeeded', // en 半句
    ],
    en: [
      'no `FileChanged`, and no',
      '14 matchers',
      '不推断写入工具成败', // zh 半句
    ],
  }
  for (const [name, half] of [['zh', halves.zh], ['en', halves.en]]) {
    for (const lit of BANNED[name]) {
      assert.ok(
        !half.includes(lit),
        `MIGRATION ${name} 半仍含禁用字面 '${lit}'（CFG-05 旧口径或 IN-04 跨界半句泄漏）`,
      )
    }
  }

  // (ii) zh 半正锚：五类句前缀逐字在场 + FileChanged 等效从句 + 17/14 计数 + 盲区句。
  assert.ok(
    halves.zh.includes('DSH 只支持五类 hook 事件：'),
    'MIGRATION zh 半缺五类宿主事件句正锚「DSH 只支持五类 hook 事件：」（五类真相守卫）',
  )
  assert.ok(
    halves.zh.includes('宿主没有 `FileChanged` 事件'),
    'MIGRATION zh 半缺 FileChanged 等效从句正锚「宿主没有 `FileChanged` 事件」',
  )
  assert.ok(
    halves.zh.includes('17 个 command hook / 14 个触发组'),
    'MIGRATION zh 半缺 17/14 计数正锚「17 个 command hook / 14 个触发组」',
  )
  assert.ok(
    halves.zh.includes('合计 14 个触发组，分布 1 / 7 / 4 / 1 / 1'),
    'MIGRATION zh 半缺五类事件分布句正锚「合计 14 个触发组，分布 1 / 7 / 4 / 1 / 1」',
  )
  assert.ok(
    halves.zh.includes('盲区如实成文'),
    'MIGRATION zh 半缺盲区句正锚「盲区如实成文」',
  )
  assert.ok(
    halves.zh.includes('不推断写入工具成败'),
    'MIGRATION zh 半缺盲区句新半句正锚「不推断写入工具成败」（IN-04）',
  )

  // (iii) en 半正锚（成对镜像）。
  assert.ok(
    halves.en.includes('DSH supports only five hook events:'),
    'MIGRATION en 半缺五类宿主事件句正锚 "DSH supports only five hook events:"（五类真相守卫）',
  )
  assert.ok(
    halves.en.includes('The host has no `FileChanged` event'),
    'MIGRATION en 半缺 FileChanged 等效从句正锚 "The host has no `FileChanged` event"',
  )
  assert.ok(
    halves.en.includes('17 command hooks / 14 trigger groups'),
    'MIGRATION en 半缺 17/14 计数正锚 "17 command hooks / 14 trigger groups"',
  )
  assert.ok(
    halves.en.includes('14 trigger groups in total, distributed 1 / 7 / 4 / 1 / 1'),
    'MIGRATION en 半缺五类事件分布句正锚 "14 trigger groups in total, distributed 1 / 7 / 4 / 1 / 1"',
  )
  assert.ok(
    halves.en.includes('the blind spot is documented as such'),
    'MIGRATION en 半缺盲区句正锚 "the blind spot is documented as such"',
  )
  assert.ok(
    halves.en.includes('does not judge whether the write itself succeeded'),
    'MIGRATION en 半缺盲区句新半句正锚 "does not judge whether the write itself succeeded"（IN-04）',
  )
})
