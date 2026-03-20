import { AppError } from './errors.js'
import type { SignupPayload } from './domain.js'

export function parseSignupPayload(body: unknown): SignupPayload {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '报名表单不能为空', 400)
  }

  const payload = body as Record<string, unknown>

  const activityId = readRequiredString(payload.activityId, 'activityId')
  const name = readRequiredString(payload.name, 'name')
  const phone = readRequiredString(payload.phone, 'phone')
  const campus = readRequiredString(payload.campus, 'campus')
  const emergencyContact = readRequiredString(payload.emergencyContact, 'emergencyContact')
  const note = readRequiredString(payload.note, 'note')

  if (!/^1\d{10}$/.test(phone)) {
    throw new AppError('VALIDATION_ERROR', '手机号格式不正确', 400, {
      field: 'phone',
    })
  }

  return {
    activityId,
    name,
    phone,
    campus,
    emergencyContact,
    note,
  }
}

function readRequiredString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError('VALIDATION_ERROR', `${field} 不能为空`, 400, {
      field,
    })
  }

  return value.trim()
}
