import { ApiResponse, responseFailure, responseSuccess } from '../http/response'
import { HttpClient } from '../http/client'
import { SecretName } from '../types/secrets'
import { LoadVaultOptions } from '../types/vaults'
import { expandAndInjectEnv } from './envExpansion'
import { printSecretsTable } from './table'

type LoadedSecrets = Array<{ name: SecretName; value: string }>

/** Lists the secrets at the given path and injects them into the process. */
export async function loadSecrets<TCode extends string>(args: {
  client: HttpClient
  path: string
  /** Name or ID to print, when known. */
  vault?: string
  options?: LoadVaultOptions
}): Promise<ApiResponse<null, TCode>> {
  const { client, path, vault, options } = args
  const verbose = options?.verbose === true

  const query: Record<string, string | boolean> = { include_value: true, omit: 'comment' }

  if (options?.expandRefs) {
    query.expand_refs = true
  }

  const {
    data: secrets,
    error,
    status,
  } = await client.sendApiRequest<LoadedSecrets, TCode>({ method: 'GET', path, query })

  if (error) {
    return responseFailure(error, status)
  }

  if (!secrets) {
    return responseFailure<TCode>(
      {
        code: 'server.connection_failed',
        message: 'Could not load vault data.',
      },
      status
    )
  }

  if (verbose) {
    console.log(vault ? `\nLoaded vault: ${vault}` : '\nLoaded vault')
  }

  if (secrets.length === 0) {
    if (verbose) {
      console.log(`No secrets found`)
    }

    return responseSuccess(null, status)
  }

  const secretsObj = secrets.reduce((obj: { [name: string]: string }, item) => {
    obj[item.name] = item.value
    return obj
  }, {})

  expandAndInjectEnv(secretsObj)

  if (options?.printSecrets === 'name') {
    printSecretsTable.names(secrets)
  } else if (options?.printSecrets === 'masked') {
    printSecretsTable.masked(secrets)
  }

  return responseSuccess(null, status)
}
