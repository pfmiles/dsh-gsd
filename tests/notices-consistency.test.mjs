// tests/notices-consistency.test.mjs — THIRD-PARTY-NOTICES.md canonical 行与
// build.mjs 取件判定链的持久守卫（phase 10 validate 追加：10-01 Task 1 的
// 行门 / 字节门 / 默认值门机器化，执行期 inline gate 沉淀为自动化测试）。
//
// 覆盖 UPG-01 的可判性切片：
// ① canonical 1.26.0 行 byte-exact 恰 1 + 五旧行全行字节不动（回归档证据；
//    全行比对可查行内 sha1/sha512/URL 任一字节漂移，前缀计数查不出）；
// ② build.mjs 默认值恰 1 个 1.26.0 字面量 + 注释句 + :321 格式 regex 勿动；
// ③ `.build-cache/opengsd-gsd-core-1.26.0.tgz` 若在场必须逐字节双哈希命中
//    notices 行（WR-01 checkTarballIntegrity 的真值源；冷克隆缓存缺席时按
//    WR-02 惯例 skip 并说明——字节判据在构建期由 fail-closed 承接）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NOTICES = readFileSync(join(ROOT, 'THIRD-PARTY-NOTICES.md'), 'utf8')
const BUILD = readFileSync(join(ROOT, 'build.mjs'), 'utf8')

const ROW_1260 = '| @opengsd/gsd-core | 1.26.0 | 19f2244a43a211f5b4615ae8ebd494bdb4d97d74 | sha512-de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'
const ROW_1250 = '| @opengsd/gsd-core | 1.25.0 | 8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937 | sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'
const ROW_1240 = '| @opengsd/gsd-core | 1.24.0 | 468084a01814a4e41702df73e63a5506a64dd146 | sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'
const ROW_1230 = '| @opengsd/gsd-core | 1.23.0 | f86a165df902c5c5972d74cf1dabaf32d6e492dd | sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'
const ROW_1201 = '| @opengsd/gsd-core | 1.20.1 | d632001e2541e6cccfb740bcad5b2f5c334efabd | sha512-vG3iTEmeImmFFS8CjX69n7F2bxQ3QdssO++DxhaVDa/S2k098DFoGWXkjHbCCOyfQkIIkFt7kDginryDnoPcZQ== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'
const ROW_1190 = '| @opengsd/gsd-core | 1.19.0 | 32a6080732b9033f2419739fd86d8ff156a0c8b3 | sha512-3j2ejyDoS4xo0nv9nUwlL8NhgQAEVy4HXsAGdylnEsp2toHTE5AZsDEzZTHv6mpHMtfOyr/vf9ZbdiREyFzvkQ== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |'

const count = (hay, needle) => {
  let n = 0
  let pos = 0
  while ((pos = hay.indexOf(needle, pos)) !== -1) {
    n += 1
    pos += needle.length
  }
  return n
}

test('① canonical 1.26.0 行 byte-exact 恰 1，且五旧行全行字节不动（回归档）', () => {
  assert.equal(count(NOTICES, ROW_1260), 1, 'byte-exact 1.26.0 canonical row must appear exactly once')
  for (const [v, row] of [['1.25.0', ROW_1250], ['1.24.0', ROW_1240], ['1.23.0', ROW_1230], ['1.20.1', ROW_1201], ['1.19.0', ROW_1190]]) {
    assert.equal(count(NOTICES, row), 1, `${v} legacy row drifted: full-line byte compare must stay exactly once`)
  }
})

test('② build.mjs：默认值只认一个 1.26.0 字面量 + 注释/格式 regex 勿动', () => {
  const defaultLine = "const GSD_VERSION = env('GSD_VERSION') || '1.26.0'"
  assert.equal(count(BUILD, defaultLine), 1, 'GSD_VERSION default must be exactly one 1.26.0 literal')
  assert.ok(BUILD.includes('默认 1.26.0'), ':319 comment must say 默认 1.26.0')
  assert.equal(count(BUILD, "if (!/^\\d+\\.\\d+\\.\\d+$/.test(GSD_VERSION)) {"), 1, ':321 format regex drifted')
})

test('③ 缓存 tgz（若在场）双哈希逐字节命中 notices 1.26.0 行', (t) => {
  const tgz = join(ROOT, '.build-cache', 'opengsd-gsd-core-1.26.0.tgz')
  if (!existsSync(tgz)) {
    t.skip('warm .build-cache tgz absent (cold clone) — byte criterion is enforced at build time by checkTarballIntegrity fail-closed (WR-01)')
    return
  }
  const b = readFileSync(tgz)
  assert.equal(
    createHash('sha1').update(b).digest('hex'),
    '19f2244a43a211f5b4615ae8ebd494bdb4d97d74',
    'cached tgz sha1 != notices 1.26.0 row (mirror poisoning / half download)',
  )
  assert.equal(
    createHash('sha512').update(b).digest('base64'),
    'de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg==',
    'cached tgz sha512 != notices 1.26.0 row (mirror poisoning / half download)',
  )
})
