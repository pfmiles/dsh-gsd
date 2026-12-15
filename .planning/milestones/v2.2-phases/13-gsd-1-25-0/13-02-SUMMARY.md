# Phase 13 Plan 02: UPG-02 canonical + 三档取证 Summary

canonical 锁先行(registry 现场回执→notices 1.25.0 byte-exact 行→缓存 double-hash),②/①/④ 三档构建各 exit 0 + `gates: all passed (A/B/C)` + 双锚,N=300 实测。

## 现场记录

HEAD sha:
f71d3b94e007dc47686d42d5cc6213930ec0c682

- registry 写入前重查(13-02-registry.out,显式 --registry=https://registry.npmjs.org/): shasum=`8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937`、integrity=`sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ==`;与写入行逐字节一致。
- notices 1.25.0 行 byte-exact 恰 1;四旧行(1.24.0/1.23.0/1.20.1/1.19.0)全行字节与 git diff 双证零触碰;协议段(:15-:20)逐字节不动。
- gate C 前置片(FLAGGED-2): run-gates.sh :16/:81/:95/:96 四处 72→73,零 72 残留、`bash -n` 绿、gate A/B 契约未动。
- 成功形态(三档同值): `build: fetched @opengsd/gsd-core@1.25.0, copied 77 trees, rewrote paths in 300 files, injected notes into 73 skills (73 total)` + `gates: all passed (A/B/C)`。

### 六要素证据行(N=300 实测)

| 档 | tgz 绝对路径 | SHA-512(base64) | SHA-1 | exit | 档专属 stdout 标记 |
| --- | --- | --- | --- | --- | --- |
| ② cache | /Users/wenyue/frontWorkspace/gsd-on-dsh/dsh-gsd/.build-cache/opengsd-gsd-core-1.25.0.tgz | m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ== | 8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937 | 0 | `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` |
| ① tarball | (同 ②,显式 GSD_TARBALL) | m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ== | 8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937 | 0 | `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` |
| ④ online | .gsd-build-tmp/opengsd-gsd-core-1.25.0.tgz(残影,事后哈希) | m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ== | 8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937 | 0 | `build: fetched via npm pack; unpacking with system tar` + 事后双哈希==canonical |

- 身份双锚(三档各取证,13-02-{tier2,tier1,tier4}-identity.out): `gsd-core/VERSION`==1.25.0 ∧ `runtime-identity --raw`==`{"packageName":"@opengsd/gsd-core","version":"1.25.0"}`。
- ④ 档渠道披露: 构建期取件走本机 npm 配置(默认 npm pack),不冒充 canonical;字节判据(tgz 双哈希==canonical 回执)为唯一真实性锚;canonical 核对/取件动作全部显式 registry.npmjs.org。
- 缓存归位复算(13-02-cache-restore.out): 字节不变。

## 门与偏差

- 计划内 notices「全行字节」门的 pair 串以裸 `|` 连接,与真实行 ` | ` 排版永不可能匹配(计划生成期机械缺陷);按该门 fails_when 声明语义以完整行字节串执行(git diff 双证旧行零触碰,13-02-t1-gates.stdout)。严格度只增不减。
- Tier token ②=`.build-cache integrity` / ①=`GSD_TARBALL integrity verified`,字面不可互替(两 stdout 均在场)。

## Relay 13-03

- N=300(rewrote paths in 300 files)实测,BUILD.md:29 三数与 CHANGELOG bullet 用此值;`77 trees / 73 total` 与 gates 全绿同 relay。
- build.mjs 默认值仍 1.24.0 中间态(本计划零触碰),13-03 切换;② 档缓存/gitignored 产物五树已 1.25.0 形态。
- 证据指针: /tmp/gsd13-evidence/13-02-{registry,tier2,tier1,tier4,{tier2,tier1,tier4}-identity,tier4-tgz-hash,cache-restore,t1-gates}.{out,stdout};本计划零 git 写、真实 ~/.dsh 零触碰。
