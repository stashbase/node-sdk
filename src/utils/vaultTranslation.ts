import type { ApiError, ApiResponse } from '../http/response'
import type { Vault } from '../types/vaults'

/**
 * The REST API still calls a vault `project` and keeps its secrets in one hidden environment, which it
 * accepts as `default` for every vault. This file is the only place in the SDK that deals with that.
 */

/** Base path for the secrets and webhooks of a vault. */
export const vaultPath = (vault: string) => `/v1/projects/${vault}/environments/default`

/** The API accepts both ID formats, but returns the old one. */
export const toVaultId = (id: string) => id.replace(/^proj_/, 'vault_')

export type ApiVault = Vault & { environmentCount: number }

export const toVault = ({ environmentCount: _hidden, ...vault }: ApiVault): Vault => ({
  ...vault,
  id: toVaultId(vault.id),
})

export const mapResponse = <TIn, TOut, TCode extends string>(
  response: ApiResponse<TIn, TCode>,
  map: (data: TIn) => TOut
): ApiResponse<TOut, TCode> => {
  return response.ok ? { ...response, data: map(response.data) } : response
}

const toVaultCode = (code: string) =>
  code
    // spelled this way by the API
    .replace('identfier', 'identifier')
    .replace(/environment|project/g, 'vault')

const OLD_WORDS =
  /\b(?:(GitHub |Vercel )(?:project|environment)s?|environment variables?|(an )?(?:project environment|environment|project)(s?)( accounts?)?)\b/gi

const toVaultMessage = (message: string) =>
  message.replace(
    OLD_WORDS,
    (found: string, provider?: string, article?: string, plural?: string, account?: string) => {
      // someone else's project, or a variable
      if (provider || /variable/i.test(found)) return found

      const isCapitalized = /^[A-Z]/.test(found)
      const vault = article ? 'a vault' : 'vault'
      const text = isCapitalized ? vault.charAt(0).toUpperCase() + vault.slice(1) : vault

      if (!account) return `${text}${plural ?? ''}`
      return `${text} API key${account.endsWith('s') ? 's' : ''}`
    }
  )

/** Errors from the API with codes and messages that say vault. */
export const toVaultError = (error: ApiError): ApiError => {
  return {
    ...error,
    code: toVaultCode(error.code),
    message: toVaultMessage(error.message),
  }
}
