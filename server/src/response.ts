import type { FastifyReply, FastifyRequest } from 'fastify'
import { randomUUID } from 'node:crypto'
import { AppError } from './errors.js'

export function ensureTraceId(request: FastifyRequest) {
  const traceId =
    request.headers['x-trace-id']?.toString() ||
    request.id ||
    `trace_${randomUUID().slice(0, 8)}`

  request.headers['x-trace-id'] = traceId
  return traceId
}

export function sendSuccess<T>(request: FastifyRequest, reply: FastifyReply, data: T) {
  return reply.send({
    success: true,
    traceId: ensureTraceId(request),
    data,
  })
}

export function sendError(request: FastifyRequest, reply: FastifyReply, error: unknown) {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      success: false,
      traceId: ensureTraceId(request),
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    })
  }

  return reply.status(500).send({
    success: false,
    traceId: ensureTraceId(request),
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: '服务暂时开小差了，请稍后再试',
    },
  })
}
