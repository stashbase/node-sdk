import { ApiError } from '../http/response'
import {
  InvalidVaultIdentifierErrorCode,
  VaultNameUsesIdFormatErrorCode,
  InvalidVaultNameErrorCode,
  NewVaultNameEqualsOriginalErrorCode,
  InvalidVaultPageNumberErrorCode,
  InvalidVaultPageSizeErrorCode,
  InvalidVaultSortByErrorCode,
  InvalidVaultOrderErrorCode,
  InvalidVaultSearchErrorCode,
} from '../types/errors/vaults'
import { MissingPropertiesToUpdateErrorCode, SdkErrorCode, GlobalErrorCode } from '../types/errors'

export const createApiError = <TCode extends string>(args: {
  code: TCode
  message: string
  details?: unknown
}): ApiError<TCode> => {
  return {
    code: args.code,
    message: args.message,
    details: args.details,
  }
}

export const connectionFailedError: ApiError<SdkErrorCode> = createApiError({
  code: 'server.connection_failed',
  message: 'Could not connect to the API server. Please try again later.',
})

export const serverTemporaryUnavailableError: ApiError<GlobalErrorCode> = createApiError({
  code: 'server.temporary_unavailable',
  message: 'API service is temporarily unavailable. Please try again later.',
})

export const invalidVaultIdentifierError: ApiError<InvalidVaultIdentifierErrorCode> =
  createApiError({
    code: 'validation.invalid_vault_identifier',
    details: {
      nameExamples: ['my-vault', 'booking-app-1', 'super_app'],
      idExample: 'vault_9Ve7ijuUMuwh9fb1j7CyBq',
    },
    message:
      "Invalid vault identifier. Either a name or Id can be used. The name must be alphanumeric, may include underscores (_) and hyphens (-), and must be between 2 and 40 characters long. The Id must start with the prefix 'vault_' followed by 22 alphanumeric characters.",
  })

export const newVaultNameEqualsOriginal: ApiError<NewVaultNameEqualsOriginalErrorCode> =
  createApiError({
    code: 'validation.new_vault_name_equals_original',
    message: 'The new vault name cannot be the same as the original vault name.',
  })

export const vaultNameUsesIdFormat: ApiError<VaultNameUsesIdFormatErrorCode> = createApiError({
  code: 'validation.vault_name_uses_id_format',
  message:
    "The provided vault name appears to be in Id format. Please use a valid name format: alphanumeric, with optional underscores (_) and hyphens (-), between 2 and 40 characters long. Vault names must not start with the prefix 'vault_' followed by 22 alphanumeric characters.",
  details: {
    validNameExamples: ['my-vault', 'booking-app-1', 'super_app'],
    invalidNameExamples: ['vault_nVe7ijuUMuwh9fb1j7CyBq', 'vault_2vKmcBluEENNfFKtXzrHBS'],
  },
})

export const invalidVaultName: ApiError<InvalidVaultNameErrorCode> = createApiError({
  code: 'validation.invalid_vault_name',
  message:
    'Vault name must be alphanumeric and may include underscores (_) and hyphens (-), with a minimum of 2 and a maximum of 40 characters.',
  details: {
    validNameExamples: ['my-vault', 'booking-app-1', 'super_app'],
    invalidNameExamples: ['super vault', '#app-1', `joe's app`],
  },
})

export const invalidVaultPageError: ApiError<InvalidVaultPageNumberErrorCode> = createApiError({
  code: 'validation.invalid_page',
  message: 'Page number must be a number between 1 and 1000.',
  details: {
    min: 1,
    max: 1000,
    default: 1,
  },
})

export const invalidVaultPageSizeError: ApiError<InvalidVaultPageSizeErrorCode> =
  createApiError({
    code: 'validation.invalid_page_size',
    message: 'Page size must be a number between 2 and 30, defaulting to 10.',
    details: {
      min: 2,
      max: 30,
      default: 10,
    },
  })

export const invalidVaultSortByError: ApiError<InvalidVaultSortByErrorCode> = createApiError({
  code: 'validation.invalid_sort_by',
  message: 'Sort by field must be one of: name, createdAt, or updatedAt.',
  details: {
    allowedValues: ['name', 'createdAt', 'updatedAt'],
  },
})

export const invalidVaultOrderError: ApiError<InvalidVaultOrderErrorCode> = createApiError({
  code: 'validation.invalid_order',
  message: 'Order must be either "asc" or "desc".',
  details: {
    allowedValues: ['asc', 'desc'],
  },
})

export const invalidVaultSearchError: ApiError<InvalidVaultSearchErrorCode> = createApiError({
  code: 'validation.invalid_search',
  message:
    'Search value must be alphanumeric and may include underscores (_) and hyphens (-), with a minimum of 2 and a maximum of 40 characters.',
  details: {
    validSearchExamples: ['my-vault', 'booking-app-1', 'super_app'],
    invalidSearchExamples: ['super vault', '#app-1', `joe's app`],
  },
})

export const missingPropertiesToUpdateError: ApiError<MissingPropertiesToUpdateErrorCode> =
  createApiError({
    code: 'validation.missing_properties_to_update',
    message: 'At least one property to update must be provided.',
    details: {
      possibleProperties: ['name', 'description'],
    },
  })
