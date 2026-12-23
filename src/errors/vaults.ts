import { createApiError } from '.'
import { ApiError } from '../http/response'
import { VaultDescriptionTooLongErrorCode } from '../types/errors/vaults'

export const vaultDescriptionTooLongError: ApiError<VaultDescriptionTooLongErrorCode> =
  createApiError({
    code: 'validation.vault_description_too_long',
    message: 'The vault description cannot be longer than 255 characters.',
    details: {
      maxLength: 255,
    },
  })
