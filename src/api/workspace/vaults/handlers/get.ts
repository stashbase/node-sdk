import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { VaultNotFoundErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { InvalidVaultIdentifierErrorCode } from '../../../../types/errors/vaults'
import { Vault } from '../../../../types/vaults'

type GetVaultErrorCode = GenericApiErrorCode | VaultNotFoundErrorCode | InvalidVaultIdentifierErrorCode

export async function getVault(
  client: HttpClient,
  name: string
): Promise<ApiResponse<Vault, GetVaultErrorCode>> {
  return await client.sendApiRequest<Vault, GetVaultErrorCode>({
    method: 'GET',
    path: `/v1/vaults/${name}`,
  })
}
