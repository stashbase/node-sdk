import { ApiResponse } from '../../../../http/response'
import {
  GetSecretOptions,
  GetSecretQueryParams,
  Secret,
  SecretName,
} from '../../../../types/secrets'
import { VaultContextErrorCode } from '../../../../types/errors'
import { GetSecretErrorCode as SharedGetSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

type GetSecretErrorCode = SharedGetSecretsErrorCode | VaultContextErrorCode
type GetSecretResponse = Promise<ApiResponse<Secret, GetSecretErrorCode>>

export type GetSecretArgs = VaultHandlerArgs<{
  name: SecretName
  options?: GetSecretOptions
}>

async function getSecret(args: GetSecretArgs): GetSecretResponse {
  const { client, vault, name } = args
  const omit = args.options?.omit
  const expandRefs = args.options?.expandRefs

  const query: GetSecretQueryParams = {}

  if (expandRefs) {
    query.expand_refs = true
  }

  if (omit && omit.length > 0) {
    const omitStr = omit.filter((o) => o === 'comment').join(',')

    if (omitStr.length > 0) {
      query.omit = omitStr
    }
  }

  return await client.sendApiRequest<Secret, GetSecretErrorCode>({
    method: 'GET',
    path: `${vaultPath(vault)}/secrets/${name}`,
    query: Object.keys(query).length > 0 ? query : undefined,
  })
}

export { getSecret }
