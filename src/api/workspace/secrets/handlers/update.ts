import { ApiResponse } from '../../../../http/response'
import { UpdateSecretsItem, UpdateSecretsResponse } from '../../../../types/secrets'
import { VaultContextErrorCode } from '../../../../types/errors'
import { UpdateSecretsErrorCode as SharedUpdateSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type UpdateSecretsErrorCode = SharedUpdateSecretsErrorCode | VaultContextErrorCode

export type UpdateSecretsArgs = VaultHandlerArgs<{
  data: Array<UpdateSecretsItem>
}>

async function updateSecrets(
  args: UpdateSecretsArgs
): Promise<ApiResponse<UpdateSecretsResponse, UpdateSecretsErrorCode>> {
  const { client, vault, data } = args
  const path = `${vaultPath(vault)}/secrets`

  return await client.sendApiRequest<UpdateSecretsResponse, UpdateSecretsErrorCode>({
    method: 'PATCH',
    path,
    data,
  })
}

export { updateSecrets }
