import {
  CreateSecretsData,
  CreateSecretsItem,
  CreateSecretsResponse,
} from '../../../../types/secrets'
import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode } from '../../../../types/errors'
import { CreateSecretsErrorCode as SharedCreateSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type CreateSecretsErrorCode = SharedCreateSecretsErrorCode | VaultContextErrorCode

export type CreateSecretsArgs = VaultHandlerArgs<{
  data: CreateSecretsItem[]
}>

async function createSecrets(
  args: CreateSecretsArgs
): Promise<ApiResponse<CreateSecretsResponse, CreateSecretsErrorCode>> {
  const { client, vault, data } = args
  const path = `${vaultPath(vault)}/secrets`

  return await client.sendApiRequest<CreateSecretsResponse, CreateSecretsErrorCode>({
    method: 'POST',
    path,
    data,
  })
}

export { createSecrets }
