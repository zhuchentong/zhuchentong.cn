import crypto from 'node:crypto'
// scripts/upload-cert-qiniu.mjs
// 上传 SSL 证书到七牛云，并可选择绑定到 CDN 域名
// 用法：
//   node --env-file=.env scripts/upload-cert-qiniu.mjs \
//     --privkey /path/to/privkey.pem --fullchain /path/to/fullchain.pem \
//     [--name 文件服务] [--bind file.zhuchentong.cn] [--dry-run]
//
// 说明：
// - privkey.pem -> pri（私钥）
// - fullchain.pem -> ca（证书链：服务器证书 + 中间证书）
// - 绑定 CDN 域名需要具备 CDN 管理权限的 AccessKey/SecretKey，否则会返回 401
import { readFileSync } from 'node:fs'
import process from 'node:process'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    'privkey': { type: 'string' },
    'fullchain': { type: 'string' },
    'name': { type: 'string', default: '文件服务' },
    'bind': { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
})

const AK = process.env.QINIU_ACCESS_KEY
const SK = process.env.QINIU_SECRET_KEY
const API = 'https://api.qiniu.com'

if (!AK || !SK) {
  console.error('✗ 缺少 QINIU_ACCESS_KEY / QINIU_SECRET_KEY（请通过 --env-file=.env 提供）')
  process.exit(1)
}
if (!values.privkey || !values.fullchain) {
  console.error('✗ 缺少参数：--privkey <privkey.pem> --fullchain <fullchain.pem>')
  process.exit(1)
}

/** 七牛管理凭证签名（QBox） */
function sign(method, path, query, body) {
  const signingStr = `${method} ${path}${query ? `?${query}` : ''}\n${body}`
  const digest = crypto.createHmac('sha1', SK).update(signingStr).digest('base64')
  return `QBox ${AK}:${digest}`
}

async function call(method, path, query = '', body = '') {
  const url = `${API}${path}${query ? `?${query}` : ''}`
  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': sign(method, path, query, body),
      'Content-Type': 'application/json',
    },
    body: body || undefined,
  })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  }
  catch {
    json = { raw: text }
  }
  return { status: res.status, json }
}

async function main() {
  const privkey = readFileSync(values.privkey, 'utf8').trim()
  const fullchain = readFileSync(values.fullchain, 'utf8').trim()

  // 基本校验，避免把空文件/错误文件传上去
  if (!privkey.includes('BEGIN') || !privkey.includes('PRIVATE KEY')) {
    throw new Error('privkey.pem 内容不像私钥（缺少 PRIVATE KEY 标记）')
  }
  if (!fullchain.includes('BEGIN CERTIFICATE')) {
    throw new Error('fullchain.pem 内容不像证书链（缺少 BEGIN CERTIFICATE）')
  }

  // 指纹仅用于日志识别，不输出证书内容
  const fingerprint = crypto.createHash('sha256').update(fullchain).digest('hex').slice(0, 16)
  console.log(`私钥：${values.privkey}`)
  console.log(`证书链：${values.fullchain}`)
  console.log(`证书链指纹（sha256 前 16 位）：${fingerprint}`)

  if (values['dry-run']) {
    console.log('\n[dry-run] 校验通过，未上传。')
    return
  }

  // 上传证书：pri = 私钥，ca = 证书链
  const body = JSON.stringify({ pri: privkey, ca: fullchain, name: values.name })
  console.log('\n上传证书到七牛…')
  const upload = await call('POST', '/sslcert', '', body)
  console.log(`  响应：HTTP ${upload.status} ${JSON.stringify(upload.json).slice(0, 300)}`)

  const certid = upload.json?.certid ?? upload.json?.cert?.certid
  if (!certid) {
    throw new Error('上传响应中没有 certid，请检查返回内容')
  }
  console.log(`  ✓ certid：${certid}`)

  // 可选：绑定 CDN 域名
  if (values.bind) {
    console.log(`\n绑定域名 ${values.bind}…`)
    const bind = await call(
      'POST',
      `/domain/${values.bind}/sslcert`,
      '',
      JSON.stringify({ certid }),
    )
    console.log(`  响应：HTTP ${bind.status} ${JSON.stringify(bind.json).slice(0, 300)}`)
    if (bind.status === 200) {
      console.log('  ✓ 绑定成功，等待 CDN 生效（通常几分钟）')
    }
    else {
      console.log('  ⚠ 绑定失败：请在七牛控制台 → CDN → 域名 → HTTPS 配置中选择新证书')
    }
  }
  else {
    console.log('\n下一步：在七牛控制台 → CDN → file.zhuchentong.cn → HTTPS 配置 → 选择新证书')
  }
}

main().catch((err) => {
  console.error(`\n✗ 执行失败：${err.message}`)
  process.exit(1)
})
