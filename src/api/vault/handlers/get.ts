import { HttpClient } from '../../../http/client'
import { ApiResponse } from '../../../http/response'
import { GenericApiErrorCode } from '../../../types/errors'
import { CurrentVault } from '../../../types/vaults'

type GetVaultErrorCode = GenericApiErrorCode

async function getVault(client: HttpClient): Promise<ApiResponse<CurrentVault, GetVaultErrorCode>> {
  return await client.sendApiRequest<CurrentVault, GetVaultErrorCode>({
    method: 'GET',
    path: '/v1/vault',
  })
}

export { getVault }
