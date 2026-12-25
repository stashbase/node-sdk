import VaultClient from './api/vault/api'
import { VaultsAPI } from './api/workspace/vaults/api'
import { SecretsAPI } from './api/workspace/secrets/api'
import { createHttpClient, HttpClient } from './http/client'
import type { HttpClientHooks, HttpRequestOptions } from './http/client'
import verifyWebhook from './webhooks/verify'
import { WebhooksAPI as WsWebhooksAPI } from './api/workspace/webhooks/api'
import { getCurrentAuthDetails } from './api/shared/handlers/whoami'
import { SearchSecretsOptions } from './types/secrets'
export * from './generate'
export * from './types/auth'
export * from './types/pagination'
export * from './types/vaults'
export * from './types/secrets'
export * from './types/webhooks'
export * from './types/errors/index'
export * from './errors/helpers'
export {
  DEFAULT_API_BASE_URL,
  DEFAULT_API_TIMEOUT_MS,
  MAX_API_TIMEOUT_MS,
  DEFAULT_API_RETRIES,
  MAX_API_RETRIES,
} from './http/client'
export type * as VaultErrors from './types/errors/vaults'
export type * as SecretErrors from './types/errors/secrets'
export type * as WebhookErrors from './types/errors/webhooks'
export { ApiError, ApiResponse } from './http/response'
export { HookExecutionError } from './http/client'
export type {
  HttpHookName,
  HttpClientHooks,
  HttpBeforeRequestHookContext,
  HttpAfterResponseHookContext,
  HttpErrorHookContext,
  HttpRequestOptions,
} from './http/client'

export type ClientScope = 'workspace' | 'vault'
export type ClientTransportOptions = {
  /** Request timeout in milliseconds. Defaults to 5000 and is hard capped at 10000. */
  timeoutMs?: number
  /** Number of request attempts before failing. Hard capped by SDK. */
  retries?: number
  /** Transport hooks for request/response/error lifecycle. */
  hooks?: HttpClientHooks
}

export type ClientRuntimeOptions = {
  hooks?: HttpClientHooks
}
export type ClientRequestOptions = HttpRequestOptions
export type CreateClientOptions =
  | ({ apiKey: string; scope: 'workspace' } & ClientTransportOptions)
  | ({ apiKey: string; scope: 'vault' } & ClientTransportOptions)

export type WorkspaceVaultContext = {
  scope: 'workspace'
  vault: string
  secrets: SecretsAPI
  webhooks: WsWebhooksAPI
}

/**
 * Creates an SDK object that encapsulates functionality for managing vaults, secrets and webhooks.
 *
 * @param apiKey - Service or Personal API key.
 * @param options - Optional transport options.
 * @returns An object containing methods for interacting with vaults, secrets and webhooks.
 */
export function createWorkspaceClient(apiKey: string, options?: ClientTransportOptions) {
  return new WorkspaceClient(apiKey, options)
}

/** Client for interacting with Stashbase resources using a workspace API key with a given permissions. */
class WorkspaceClient {
  private client: HttpClient
  public readonly scope: ClientScope = 'workspace'
  public readonly options: ClientRuntimeOptions

  constructor(apiKey: string, options?: ClientTransportOptions, httpClient?: HttpClient) {
    const client =
      httpClient ??
      createHttpClient({
        authorization: { apiKey },
        ...options,
      })

    this.client = client
    this.vaults = new VaultsAPI(this.client)
    this.options = {}

    Object.defineProperty(this.options, 'hooks', {
      enumerable: true,
      configurable: false,
      get: () => this.client.getHooks(),
      set: (hooks?: HttpClientHooks) => this.client.setHooks(hooks),
    })
  }

  /** API for interacting with vaults. */
  public readonly vaults: VaultsAPI

  /**
   * Returns a client that applies request options to its operations without mutating this client.
   *
   * @example
   * const response = await client.withRequestOptions({ signal, timeoutMs: 2000 }).vaults.list()
   */
  public withRequestOptions(options: ClientRequestOptions): WorkspaceClient {
    return new WorkspaceClient('', undefined, this.client.withRequestOptions(options))
  }

  /**
   * Provides access to the Secrets API of a vault.
   *
   * @param args - An object with a `vault` property.
   * @param args.vault - The vault's name or ID.
   */
  public secrets(args: { vault: string }) {
    return new SecretsAPI(this.client, args.vault)
  }

  /**
   * Searches secrets in a vault by exact name or value.
   *
   * @param args - Search arguments.
   * @param args.vault - The vault's name or ID.
   * @returns A promise that resolves to searched secrets or an error response.
   */
  public searchSecrets(args: { vault: string } & SearchSecretsOptions) {
    const { vault, ...options } = args
    return new SecretsAPI(this.client, vault).searchSecrets(options)
  }

  /**
   * Provides access to the Webhooks API of a vault.
   *
   * @param args - An object with a `vault` property.
   * @param args.vault - The vault's name or ID.
   */
  public webhooks(args: { vault: string }) {
    return new WsWebhooksAPI(this.client, args.vault)
  }

  /**
   * Binds a vault once and returns API helpers for it.
   *
   * @param args - Context arguments.
   * @param args.vault - The vault's name or ID.
   */
  public withContext(args: { vault: string }): WorkspaceVaultContext {
    return {
      scope: 'workspace',
      vault: args.vault,
      secrets: this.secrets(args),
      webhooks: this.webhooks(args),
    }
  }

  /**
   * Retrieves information about the currently authenticated entity associated with the API key.
   *
   * @returns A promise that resolves to the currently authenticated entity data or an error response.
   */
  whoami = async () => {
    return await getCurrentAuthDetails(this.client)
  }
}

/**
 * Creates an API client for a single vault using its vault API key.
 *
 * @param apiKey - Vault API key.
 * @param options - Optional transport options.
 * @returns An object containing methods for interacting with the vault.
 */
export function createVaultClient(apiKey: string, options?: ClientTransportOptions) {
  return new VaultClient(apiKey, options)
}

/**
 * Creates an SDK client with explicit scope selection.
 *
 * This factory does not perform network discovery. API key validity and permissions
 * are validated by backend endpoints when requests are made.
 *
 * @param options - Client creation options including scope and optional transport options.
 * @returns A workspace or vault client based on requested scope.
 */
export function createClient(
  options: { apiKey: string; scope: 'workspace' } & ClientTransportOptions
): WorkspaceClient
export function createClient(
  options: { apiKey: string; scope: 'vault' } & ClientTransportOptions
): VaultClient
export function createClient(options: CreateClientOptions): WorkspaceClient | VaultClient {
  const transportOptions: ClientTransportOptions = {
    timeoutMs: options.timeoutMs,
    retries: options.retries,
    hooks: options.hooks,
  }

  return options.scope === 'vault'
    ? new VaultClient(options.apiKey, transportOptions)
    : new WorkspaceClient(options.apiKey, transportOptions)
}

export { WorkspaceClient, VaultClient, verifyWebhook }
