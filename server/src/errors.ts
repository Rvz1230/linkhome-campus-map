export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'ACTIVITY_NOT_FOUND'
  | 'NOT_FOUND'
  | 'SIGNUP_CLOSED'
  | 'DUPLICATE_SIGNUP'
  | 'LOCATION_DENIED'
  | 'MAP_PROVIDER_UNAVAILABLE'
  | 'INTERNAL_SERVER_ERROR'

export class AppError extends Error {
  code: ApiErrorCode
  statusCode: number
  details?: Record<string, unknown>

  constructor(
    code: ApiErrorCode,
    message: string,
    statusCode = 400,
    details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.details = details
  }
}
