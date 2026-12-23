import { ApiResponse } from '../../../../http/response'
import { UpsertSecretsItem, UpsertSecretsResponse } from '../../../../types/secrets'
import { VaultContextErrorCode } from '../../../../types/errors'
import { UpsertSecretsErrorCode as SharedUpsertSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type UpsertSecretsErrorCode = SharedUpsertSecretsErrorCode | VaultContextErrorCode

export type UpsertSecretsArgs = VaultHandlerArgs<{
  data: Array<UpsertSecretsItem>
}>

async function setSecrets(
  args: UpsertSecretsArgs
): Promise<ApiResponse<UpsertSecretsResponse, UpsertSecretsErrorCode>> {
  const { client, vault, data } = args
  const path = `${vaultPath(vault)}/secrets`

  return await client.sendApiRequest<UpsertSecretsResponse, UpsertSecretsErrorCode>({
    method: 'PUT',
    path,
    data,
  })
}

export { setSecrets }
