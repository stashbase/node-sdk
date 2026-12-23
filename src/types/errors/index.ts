export type GlobalErrorCode =
  | 'auth.unauthorized'
  | 'auth.expired_api_key'
  | 'rate_limit.too_many_requests'
  | 'server.internal_error'
  | 'server.temporary_unavailable'
  | 'validation.bad_request'

export type SdkErrorCode = 'server.connection_failed' | 'request.aborted' | 'request.timed_out'

export type GenericApiErrorCode = GlobalErrorCode | SdkErrorCode

export type MissingPropertiesToUpdateErrorCode = 'validation.missing_properties_to_update'
export type VaultNotFoundErrorCode = 'resource.vault_not_found'

export type VaultContextErrorCode =
  | GenericApiErrorCode
  | VaultNotFoundErrorCode
  | 'validation.invalid_vault_identifier'
