import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { VaultNotFoundErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { InvalidVaultIdentifierErrorCode } from '../../../../types/errors/vaults'
import { Vault } from '../../../../types/vaults'
import { ApiVault, mapResponse, toVault } from '../../../../utils/vaultTranslation'

type GetVaultErrorCode = GenericApiErrorCode | VaultNotFoundErrorCode | InvalidVaultIdentifierErrorCode

export async function getVault(
  client: HttpClient,
  name: string
): Promise<ApiResponse<Vault, GetVaultErrorCode>> {
  const response = await client.sendApiRequest<ApiVault, GetVaultErrorCode>({
    method: 'GET',
    path: `/v1/projects/${name}`,
  })

  return mapResponse(response, toVault)
}
