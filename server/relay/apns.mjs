import { connect } from 'node:http2'
import { createPrivateKey, sign } from 'node:crypto'

const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url')

export function apnsJwt(key, kid, team, now = Date.now()) {
  const head = `${b64({ alg: 'ES256', kid })}.${b64({ iss: team, iat: Math.floor(now / 1000) })}`
  return `${head}.${sign('sha256', Buffer.from(head), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`
}

export function apnsFromEnv(env = process.env) {
  const { APNS_KEY, APNS_KEY_ID, APNS_TEAM_ID } = env
  if (!APNS_KEY || !APNS_KEY_ID || !APNS_TEAM_ID) return null
  const key = createPrivateKey(APNS_KEY.includes('BEGIN') ? APNS_KEY.replace(/\\n/g, '\n') : Buffer.from(APNS_KEY, 'base64').toString())
  let jwt = '', at = 0
  const token = () => {
    if (Date.now() - at < 40 * 60_000) return jwt
    at = Date.now()
    return (jwt = apnsJwt(key, APNS_KEY_ID, APNS_TEAM_ID, at))
  }
  const sessions = new Map()
  const session = host => {
    let s = sessions.get(host)
    if (!s || s.closed || s.destroyed) {
      s = connect(`https://${host}`)
      s.on('error', () => sessions.delete(host))
      s.on('close', () => sessions.delete(host))
      sessions.set(host, s)
    }
    return s
  }
  return ({ device, topic, sandbox, collapse, payload }) => new Promise(resolve => {
    const req = session(sandbox ? 'api.sandbox.push.apple.com' : 'api.push.apple.com').request({
      ':method': 'POST',
      ':path': `/3/device/${device}`,
      authorization: `bearer ${token()}`,
      'apns-topic': topic,
      'apns-push-type': 'alert',
      'apns-priority': '10',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 3 * 3600),
      'apns-collapse-id': collapse,
    })
    let body = ''
    req.setEncoding('utf8')
    req.on('response', h => req.on('end', () => resolve({ status: Number(h[':status']), reason: body ? JSON.parse(body).reason : undefined })))
    req.on('data', d => { body += d })
    req.on('error', () => resolve({ status: 0 }))
    req.end(JSON.stringify(payload))
  })
}
