import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { ListSecretsErrorCode } from '../../../../types/errors/secrets'
import { ListSecretsMetadataResponse } from '../../../../types/secrets'

async function listSecretsMetadata(
  client: HttpClient
): Promise<ApiResponse<ListSecretsMetadataResponse, ListSecretsErrorCode>> {
  return client.sendApiRequest<ListSecretsMetadataResponse, ListSecretsErrorCode>({
    method: 'GET',
    path: '/v1/environment/secrets/metadata',
  })
}

export { listSecretsMetadata }
