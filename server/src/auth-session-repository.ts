import { createHash, randomBytes } from 'node:crypto'
import { UserAccountStatus } from '@prisma/client'
import { AppError } from './errors.js'
import { prisma } from './prisma.js'

export interface AuthSessionSnapshot {
  id: string
  userId: string
  refreshTokenExpiresAt: string
  revokedAt: string | null
  revokedReason: string | null
  createdAt: string
  updatedAt: string
}

export interface AuthSessionRefreshResult {
  session: AuthSessionSnapshot
  userId: string
  openid: string
  refreshToken: string
}

function toIso(value: Date) {
  return value.toISOString()
}

function toSnapshot(record: {
  id: string
  userId: string
  refreshTokenExpiresAt: Date
  revokedAt: Date | null
  revokedReason: string | null
  createdAt: Date
  updatedAt: Date
}): AuthSessionSnapshot {
  return {
    id: record.id,
    userId: record.userId,
    refreshTokenExpiresAt: toIso(record.refreshTokenExpiresAt),
    revokedAt: record.revokedAt ? toIso(record.revokedAt) : null,
    revokedReason: record.revokedReason,
    createdAt: toIso(record.createdAt),
    updatedAt: toIso(record.updatedAt),
  }
}

function normalizeSecretValue(value: string, field: string) {
  const trimmed = value.trim()

  if (!trimmed) {
    throw new AppError('VALIDATION_ERROR', `${field} 不能为空`, 400, {
      field,
    })
  }

  return trimmed
}

function generateRefreshToken() {
  return randomBytes(48).toString('base64url')
}

export function hashRefreshToken(refreshToken: string) {
  return createHash('sha256').update(normalizeSecretValue(refreshToken, 'refreshToken')).digest('hex')
}

export async function createAuthSession(
  userId: string,
  refreshTokenTtlSeconds: number,
): Promise<{
  session: AuthSessionSnapshot
  refreshToken: string
}> {
  const refreshToken = generateRefreshToken()
  const session = await prisma.authSession.create({
    data: {
      userId,
      refreshTokenHash: hashRefreshToken(refreshToken),
      refreshTokenExpiresAt: new Date(Date.now() + refreshTokenTtlSeconds * 1000),
    },
  })

  return {
    session: toSnapshot(session),
    refreshToken,
  }
}

export async function ensureActiveAuthSession(sessionId: string) {
  const session = await prisma.authSession.findUnique({
    where: {
      id: normalizeSecretValue(sessionId, 'sessionId'),
    },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      user: {
        select: {
          accountStatus: true,
        },
      },
    },
  })

  if (!session || session.revokedAt) {
    throw new AppError('UNAUTHORIZED', '登录态无效或已过期', 401)
  }

  if (session.user.accountStatus === UserAccountStatus.BANNED) {
    throw new AppError('FORBIDDEN', '账号已被封禁，暂时无法使用登录态', 403)
  }

  return session
}

export async function refreshAuthSession(
  refreshToken: string,
  refreshTokenTtlSeconds: number,
): Promise<AuthSessionRefreshResult> {
  const normalizedRefreshToken = normalizeSecretValue(refreshToken, 'refreshToken')
  const refreshTokenHash = hashRefreshToken(normalizedRefreshToken)

  return prisma.$transaction(async (tx) => {
    const session = await tx.authSession.findUnique({
      where: {
        refreshTokenHash,
      },
      include: {
        user: {
          select: {
            id: true,
            wechatOpenId: true,
            accountStatus: true,
          },
        },
      },
    })

    if (!session || session.revokedAt) {
      throw new AppError('UNAUTHORIZED', '刷新令牌无效或已过期', 401)
    }

    if (session.refreshTokenExpiresAt.getTime() <= Date.now()) {
      throw new AppError('UNAUTHORIZED', '刷新令牌已过期，请重新登录', 401)
    }

    if (session.user.accountStatus === UserAccountStatus.BANNED) {
      await tx.authSession.update({
        where: {
          id: session.id,
        },
        data: {
          revokedAt: new Date(),
          revokedReason: 'user_banned',
        },
      })

      throw new AppError('FORBIDDEN', '账号已被封禁，暂时无法刷新登录态', 403)
    }

    const nextRefreshToken = generateRefreshToken()
    const updatedSession = await tx.authSession.update({
      where: {
        id: session.id,
      },
      data: {
        refreshTokenHash: hashRefreshToken(nextRefreshToken),
        refreshTokenExpiresAt: new Date(Date.now() + refreshTokenTtlSeconds * 1000),
      },
    })

    return {
      session: toSnapshot(updatedSession),
      userId: session.userId,
      openid: session.user.wechatOpenId ?? session.user.id,
      refreshToken: nextRefreshToken,
    }
  })
}

export async function revokeAuthSessionById(sessionId: string, reason = 'logout') {
  await prisma.authSession.updateMany({
    where: {
      id: normalizeSecretValue(sessionId, 'sessionId'),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
      revokedReason: reason,
    },
  })
}

export async function revokeAuthSessionByRefreshToken(refreshToken: string, reason = 'logout') {
  const normalizedRefreshToken = normalizeSecretValue(refreshToken, 'refreshToken')

  await prisma.authSession.updateMany({
    where: {
      refreshTokenHash: hashRefreshToken(normalizedRefreshToken),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
      revokedReason: reason,
    },
  })
}

export async function revokeAuthSessionsByUserId(userId: string, reason = 'permission-revoked') {
  await prisma.authSession.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
      revokedReason: reason,
    },
  })
}
