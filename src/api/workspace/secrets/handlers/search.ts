import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode, GenericApiErrorCode } from '../../../../types/errors'
import { SearchSecretsErrorCode as SharedSearchSecretsErrorCode } from '../../../../types/errors/secrets'
import { VaultHandlerArgs } from '../../../../types/arguments'
import {
  SearchSecretsByNameItem,
  SearchSecretsByValueItem,
  SearchSecretsOptions,
  SearchSecretsQueryParams,
  SearchSecretsResponse,
} from '../../../../types/secrets'
import { mapResponse } from '../../../../utils/vaultTranslation'

type SearchSecretsErrorCode =
  | SharedSearchSecretsErrorCode
  | GenericApiErrorCode
  | VaultContextErrorCode

export type SearchSecretsArgs = VaultHandlerArgs<{ options: SearchSecretsOptions }>

/** The API also lists the environments a secret was found in, which says nothing for a vault. */
type ApiSearchSecretsItem = SearchSecretsByNameItem | SearchSecretsByValueItem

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

  const response = await client.sendApiRequest<ApiSearchSecretsItem[], SearchSecretsErrorCode>({
    method: 'GET',
    path: `/v1/projects/${vault}/secrets/search`,
    query,
  })

  return mapResponse(
    response,
    (items) =>
      items.map((item) =>
        'secretName' in item
          ? { secretName: item.secretName }
          : { secretValue: item.secretValue }
      ) as SearchSecretsResponse
  )
}

export { searchSecrets }
