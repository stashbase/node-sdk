import { ApiResponse } from '../../../../http/response'
import { DeleteSecretsResponse, SecretName } from '../../../../types/secrets'
import { VaultContextErrorCode } from '../../../../types/errors'
import { DeleteSecretsErrorCode as SharedDeleteSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type DeleteSecretsErrorCode = SharedDeleteSecretsErrorCode | VaultContextErrorCode

export type DeleteSecretsArgs = VaultHandlerArgs<{
  names: Array<SecretName>
}>

async function deleteSecrets(
  args: DeleteSecretsArgs
): Promise<ApiResponse<DeleteSecretsResponse, DeleteSecretsErrorCode>> {
  const { client, vault, names } = args
  const path = `${vaultPath(vault)}/secrets/delete`

  return await client.sendApiRequest<DeleteSecretsResponse, DeleteSecretsErrorCode>({
    method: 'POST',
    path,
    data: names,
  })
}

export { deleteSecrets }
