import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { AppError } from './errors.js'

export interface AuthTokenPayload {
  jti: string
  sub: string
  openid: string
  sid: string
  iat: number
  exp: number
  iss: 'linkhome-api'
  aud: 'linkhome-miniapp'
}

const tokenHeader = {
  alg: 'HS256',
  typ: 'JWT',
} as const

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString('base64url')
}

function decodeBase64Url(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8')
}

function signInput(signingInput: string, secret: string) {
  return createHmac('sha256', secret).update(signingInput).digest('base64url')
}

export function issueAuthToken(
  input: {
    userId: string
    openid: string
    sessionId: string
  },
  secret: string,
  ttlSeconds: number,
) {
  const issuedAt = Math.floor(Date.now() / 1000)
  const expiresAt = issuedAt + ttlSeconds
  const payload: AuthTokenPayload = {
    jti: randomUUID(),
    sub: input.userId,
    openid: input.openid,
    sid: input.sessionId,
    iat: issuedAt,
    exp: expiresAt,
    iss: 'linkhome-api',
    aud: 'linkhome-miniapp',
  }

  const encodedHeader = encodeBase64Url(JSON.stringify(tokenHeader))
  const encodedPayload = encodeBase64Url(JSON.stringify(payload))
  const signingInput = `${encodedHeader}.${encodedPayload}`

  return {
    token: `${signingInput}.${signInput(signingInput, secret)}`,
    expiresAt: new Date(expiresAt * 1000).toISOString(),
  }
}

export function verifyAuthToken(token: string, secret: string) {
  const [encodedHeader, encodedPayload, encodedSignature] = token.split('.')

  if (!encodedHeader || !encodedPayload || !encodedSignature) {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  const signingInput = `${encodedHeader}.${encodedPayload}`
  const expectedSignature = Buffer.from(signInput(signingInput, secret), 'utf8')
  const actualSignature = Buffer.from(encodedSignature, 'utf8')

  if (
    expectedSignature.length !== actualSignature.length ||
    !timingSafeEqual(expectedSignature, actualSignature)
  ) {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  let header: { alg?: string; typ?: string }
  let payload: Partial<AuthTokenPayload>

  try {
    header = JSON.parse(decodeBase64Url(encodedHeader))
    payload = JSON.parse(decodeBase64Url(encodedPayload)) as Partial<AuthTokenPayload>
  } catch {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  if (header.alg !== 'HS256' || header.typ !== 'JWT') {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  if (
    typeof payload.jti !== 'string' ||
    payload.jti.trim().length === 0 ||
    typeof payload.sub !== 'string' ||
    payload.sub.trim().length === 0 ||
    typeof payload.openid !== 'string' ||
    payload.openid.trim().length === 0 ||
    typeof payload.sid !== 'string' ||
    payload.sid.trim().length === 0 ||
    typeof payload.iat !== 'number' ||
    typeof payload.exp !== 'number'
  ) {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  const now = Math.floor(Date.now() / 1000)

  if (payload.exp <= now) {
    throw new AppError('UNAUTHORIZED', '登录态已过期，请重新登录', 401)
  }

  return {
    sub: payload.sub,
    openid: payload.openid,
    sid: payload.sid,
    iat: payload.iat,
    exp: payload.exp,
    iss: payload.iss ?? 'linkhome-api',
    aud: payload.aud ?? 'linkhome-miniapp',
  }
}
