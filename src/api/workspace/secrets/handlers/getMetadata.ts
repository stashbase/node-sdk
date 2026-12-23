import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode } from '../../../../types/errors'
import { GetSecretErrorCode as SharedGetSecretErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { GetSecretMetadataResponse, SecretName } from '../../../../types/secrets'
import { vaultPath } from '../../../../utils/vaultTranslation'

type GetSecretMetadataErrorCode = SharedGetSecretErrorCode | VaultContextErrorCode

export type GetSecretMetadataArgs = VaultHandlerArgs<{
  name: SecretName
}>

async function getSecretMetadata(
  args: GetSecretMetadataArgs
): Promise<ApiResponse<GetSecretMetadataResponse, GetSecretMetadataErrorCode>> {
  const { client, vault, name } = args

  return await client.sendApiRequest<GetSecretMetadataResponse, GetSecretMetadataErrorCode>({
    method: 'GET',
    path: `${vaultPath(vault)}/secrets/${name}/metadata`,
  })
}

export { getSecretMetadata }
