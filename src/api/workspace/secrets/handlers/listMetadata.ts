import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { ListSecretsMetadataResponse } from '../../../../types/secrets'
import { vaultPath } from '../../../../utils/vaultTranslation'

type ListSecretsMetadataErrorCode = GenericApiErrorCode | VaultContextErrorCode

export type ListSecretsMetadataArgs = VaultHandlerArgs<undefined>

async function listSecretsMetadata(
  args: ListSecretsMetadataArgs
): Promise<ApiResponse<ListSecretsMetadataResponse, ListSecretsMetadataErrorCode>> {
  const { client, vault } = args

  return await client.sendApiRequest<ListSecretsMetadataResponse, ListSecretsMetadataErrorCode>({
    method: 'GET',
    path: `${vaultPath(vault)}/secrets/metadata`,
  })
}

export { listSecretsMetadata }
