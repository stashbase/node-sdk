import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import {
  InvalidVaultNameErrorCode,
  VaultAlreadyExistsErrorCode,
  VaultDescriptionTooLongErrorCode,
  VaultLimitReachedErrorCode,
  VaultNameUsesIdFormatErrorCode,
} from '../../../../types/errors/vaults'
import { GenericApiErrorCode } from '../../../../types/errors'
import { Vault } from '../../../../types/vaults'

type CreateVaultErrorCode =
  | GenericApiErrorCode
  | InvalidVaultNameErrorCode
  | VaultDescriptionTooLongErrorCode
  | VaultNameUsesIdFormatErrorCode
  | VaultAlreadyExistsErrorCode
  | VaultLimitReachedErrorCode

export type CreateVaultData = {
  name: string
  description?: string | null
}

export async function createVault(
  client: HttpClient,
  data: CreateVaultData
): Promise<ApiResponse<Vault, CreateVaultErrorCode>> {
  return await client.sendApiRequest<Vault, CreateVaultErrorCode>({
    method: 'POST',
    path: '/v1/vaults',
    data,
  })
}
