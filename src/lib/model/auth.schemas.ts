import { z } from 'zod'
import { ErrorStatus } from '@/lib/api/enums'
import {
  DOMAIN_PASSWORD_RECOVERY_RECAPTCHA_INVALID_CODE_MESSAGE,
  DOMAIN_PASSWORD_RECOVERY_RECAPTCHA_INVALID_MESSAGE,
  PASSWORD_PATTERN,
  PASSWORD_PATTERN_MESSAGE,
  USERNAME_PATTERN,
  USERNAME_PATTERN_MESSAGE,
} from './constants'

export const usernameSchema = z
  .string()
  .min(6, 'Username must be longer than or equal to 6 characters')
  .max(30, 'Username must be shorter than or equal to 30 characters')
  .regex(USERNAME_PATTERN, USERNAME_PATTERN_MESSAGE)

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .pipe(z.email('The email must match the format example@example.com'))

export const passwordBaseSchema = z
  .string()
  .min(6, 'Password must be longer than or equal to 6 characters')
  .max(20, 'Password must be shorter than or equal to 20 characters')

export const passwordSchema = passwordBaseSchema.regex(PASSWORD_PATTERN, PASSWORD_PATTERN_MESSAGE)

export const recaptchaTokenSchema = z
  .string()
  .min(1, DOMAIN_PASSWORD_RECOVERY_RECAPTCHA_INVALID_MESSAGE)

export const recoveryCodeSchema = z
  .string()
  .min(1, DOMAIN_PASSWORD_RECOVERY_RECAPTCHA_INVALID_CODE_MESSAGE)

// export const termsAcceptedSchema = z.literal(true, {
//   error: 'isTermsAccepted must be equal to true',
// })

export const termsAcceptedSchema = z.boolean().refine(val => val === true, {
  message: 'You must accept the terms and conditions',
})

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordBaseSchema,
})

export const registrationSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    passwordConfirmation: passwordSchema,
    isTermsAccepted: termsAcceptedSchema,
  })
  .refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
    message: 'Passwords must match',
    path: ['passwordConfirmation'],
  })

export const registrationConfirmationSchema = z.object({
  code: z
    .string()
    .min(36, 'Confirmation code must be exactly 36 characters')
    .max(36, 'Confirmation code must be exactly 36 characters'),
})

export const resendConfirmationEmailSchema = z.object({
  email: emailSchema,
})

export const passwordRecoverySchema = z.object({
  email: emailSchema,
  recaptchaToken: recaptchaTokenSchema,
})

export const validatePasswordRecoveryCodeSchema = z.object({
  recoveryCode: recoveryCodeSchema,
})

export const newPasswordSchema = z
  .object({
    recoveryCode: recoveryCodeSchema,
    newPassword: passwordSchema,
    newPasswordConfirmation: passwordBaseSchema,
  })
  .refine(({ newPassword, newPasswordConfirmation }) => newPassword === newPasswordConfirmation, {
    message: 'Passwords must match',
    path: ['newPasswordConfirmation'],
  })

export const accessTokenResponseSchema = z.object({
  accessToken: z.string(),
})

export const loginResponseSchema = accessTokenResponseSchema

export const errorMessageSchema = z.object({
  field: z.string(),
  message: z.string(),
})

export const apiErrorResponseSchema = z.object({
  code: z.enum(ErrorStatus),
  errorsMessages: z.array(errorMessageSchema),
})

export const accountTypeSchema = z.enum(['Personal', 'Business'], {
  error: 'Please select an account type',
})

export const userResponseSchema = z.object({
  id: z.string(),
  email: emailSchema,
  username: usernameSchema,
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  isEmailConfirmed: z.boolean(),
  isVerified: z.boolean(),
  isBanned: z.boolean(),
  banReason: z.string().nullable(),
  subscription_type: accountTypeSchema,
})
