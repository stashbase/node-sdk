import { HttpClient } from '../../../http/client'
import { ApiResponse } from '../../../http/response'
import { GenericApiErrorCode } from '../../../types/errors'
import { CurrentVault } from '../../../types/vaults'
import { mapResponse, toVaultId } from '../../../utils/vaultTranslation'

type GetVaultErrorCode = GenericApiErrorCode

type ApiCurrentVault = {
  createdAt: string
  updatedAt: string
  secretCount: number
  project: { id: string; name: string }
}

async function getVault(client: HttpClient): Promise<ApiResponse<CurrentVault, GetVaultErrorCode>> {
  const response = await client.sendApiRequest<ApiCurrentVault, GetVaultErrorCode>({
    method: 'GET',
    path: '/v1/environment',
  })

  return mapResponse(response, (data) => ({
    id: toVaultId(data.project.id),
    name: data.project.name,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    secretCount: data.secretCount,
  }))
}

export { getVault }
