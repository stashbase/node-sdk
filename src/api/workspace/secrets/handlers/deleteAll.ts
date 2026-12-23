import { DeleteAllSecretsResponse } from '../../../../types/secrets'
import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type DeleteAllSecretsErrorCode = GenericApiErrorCode | VaultContextErrorCode

export type DeleteAllSecretsArgs = VaultHandlerArgs<undefined>

async function deleteAllSecrets(
  args: DeleteAllSecretsArgs
): Promise<ApiResponse<DeleteAllSecretsResponse, DeleteAllSecretsErrorCode>> {
  const { client, vault } = args
  const path = `${vaultPath(vault)}/secrets/all`

  return await client.sendApiRequest<DeleteAllSecretsResponse, DeleteAllSecretsErrorCode>({
    method: 'DELETE',
    path,
  })
}

export { deleteAllSecrets }
