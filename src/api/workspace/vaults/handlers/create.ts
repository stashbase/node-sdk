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
import { ApiVault, mapResponse, toVault } from '../../../../utils/vaultTranslation'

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
  const response = await client.sendApiRequest<ApiVault, CreateVaultErrorCode>({
    method: 'POST',
    path: '/v1/projects',
    // a vault keeps its secrets in one hidden environment
    data: { ...data, createDefaultEnvironment: true },
  })

  return mapResponse(response, toVault)
}
