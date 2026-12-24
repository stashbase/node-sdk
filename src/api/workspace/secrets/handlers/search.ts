import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { SearchSecretsErrorCode as SharedSearchSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import {
  SearchSecretsOptions,
  SearchSecretsQueryParams,
  SearchSecretsResponse,
} from '../../../../types/secrets'

type SearchSecretsErrorCode =
  | SharedSearchSecretsErrorCode
  | GenericApiErrorCode
  | VaultContextErrorCode

export type SearchSecretsArgs = VaultHandlerArgs<{ options: SearchSecretsOptions }>

async function searchSecrets(
  args: SearchSecretsArgs
): Promise<ApiResponse<SearchSecretsResponse, SearchSecretsErrorCode>> {
  const { client, vault, options } = args
  const queryObj: SearchSecretsQueryParams = {}

  if (options.name) {
    queryObj.name = options.name

    if (options.includeValue === true) {
      queryObj.include_value = true
    }
  } else if (options.value) {
    queryObj.value = options.value
  }

  const query =
    Object.keys(queryObj).length > 0 ? (queryObj as Record<string, string | boolean>) : undefined

  return await client.sendApiRequest<SearchSecretsResponse, SearchSecretsErrorCode>({
    method: 'GET',
    path: `/v1/vaults/${vault}/secrets/search`,
    query,
  })
}

export { searchSecrets }
