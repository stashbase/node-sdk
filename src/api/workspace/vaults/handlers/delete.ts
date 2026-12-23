import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { VaultNotFoundErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { InvalidVaultIdentifierErrorCode } from '../../../../types/errors/vaults'

type DeleteVaultsErrorCode = GenericApiErrorCode | VaultNotFoundErrorCode | InvalidVaultIdentifierErrorCode

type DeleteVaultsResponseData = null

async function deleteVault(
  client: HttpClient,
  name: string
): Promise<ApiResponse<DeleteVaultsResponseData, DeleteVaultsErrorCode>> {
  return await client.sendApiRequest<DeleteVaultsResponseData, DeleteVaultsErrorCode>({
    method: 'DELETE',
    path: `/v1/projects/${name}`,
  })
}

export { deleteVault }
