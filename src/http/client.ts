import fetchWithRetry from './retry'
import { responseFailure, responseSuccess, type ApiError } from './response'
import { toCamelCase, toSnakeCase } from '../utils/serializer'
import { toVaultError } from '../utils/vaultTranslation'

declare const __SDK_VERSION__: string
declare const __SDK_DEV_API_URL__: string

export const DEFAULT_API_BASE_URL = 'https://api.stashbase.dev'
export const DEFAULT_API_TIMEOUT_MS = 5000
export const MAX_API_TIMEOUT_MS = 10000
export const DEFAULT_API_RETRIES = 3
export const MAX_API_RETRIES = 10
const VERSION = __SDK_VERSION__

export type HttpRequestMethod = 'GET' | 'DELETE' | 'POST' | 'PATCH' | 'PUT'
type Query = Record<string, string | number | boolean>
type RequestData = Record<string, unknown> | unknown[]

export type HttpRequestHookContext = {
  method: HttpRequestMethod
  path: string
  url: string
  headers: Record<string, string>
  timeoutMs?: number
  signal?: AbortSignal
  query?: Query
  data?: unknown
}

export type HttpBeforeRequestHookContext = HttpRequestHookContext
export type HttpAfterResponseHookContext = HttpRequestHookContext & { response: Response }
export type HttpErrorHookContext = HttpRequestHookContext & { error: unknown }

export type HttpClientHooks = {
  beforeRequest?: (context: HttpBeforeRequestHookContext) => void | Promise<void>
  afterResponse?: (context: HttpAfterResponseHookContext) => void | Promise<void>
  onError?: (context: HttpErrorHookContext) => void | Promise<void>
}

export type HttpHookName = keyof HttpClientHooks

export class HookExecutionError extends Error {
  public readonly hook: HttpHookName
  public readonly originalError: unknown

  constructor(hook: HttpHookName, originalError: unknown) {
    const causeMessage =
      originalError instanceof Error ? originalError.message : 'Unknown hook error'
    super(`Transport hook "${hook}" failed: ${causeMessage}`)
    this.name = 'HookExecutionError'
    this.hook = hook
    this.originalError = originalError
  }
}

export type HttpClientConfig = {
  baseUrl?: string
  version?: string
  timeoutMs?: number
  retries?: number
  hooks?: HttpClientHooks
}

export type HttpRequestOptions = {
  /** Request timeout in milliseconds. Values are capped at the SDK maximum. */
  timeoutMs?: number
  /** Signal used to cancel the request and any pending retry delay. */
  signal?: AbortSignal
}

type RequestWithData = {
  path: string
  data?: RequestData
  timeoutMs?: number
  signal?: AbortSignal
}

const parseError = (res: unknown): ApiError => {
  if (res instanceof Error && res.name === 'AbortError') {
    return {
      code: 'request.aborted',
      message: 'The request was aborted.',
    }
  }

  if (res instanceof Error && res.name === 'RequestTimeoutError') {
    return {
      code: 'request.timed_out',
      message: 'The request timed out.',
    }
  }

  if (res instanceof Error && res.name === 'ServerTemporaryUnavailableError') {
    return {
      code: 'server.temporary_unavailable',
      message: 'API service is temporarily unavailable. Please try again later.',
    }
  }

  if (typeof res === 'object' && res !== null && 'error' in res) {
    const response = res as { error?: { code?: unknown; message?: unknown; details?: unknown } }
    const code =
      typeof response.error?.code === 'string' ? response.error.code : 'server.connection_failed'
    const message =
      typeof response.error?.message === 'string' ? response.error.message : 'Unknown error'

    return {
      code,
      message,
      details: response.error?.details,
    }
  }

  return {
    code: 'server.connection_failed',
    message: 'Could not connect to the API server. Please try again later.',
  }
}

const createResponseError = async (response: Response): Promise<Record<string, unknown>> => {
  try {
    const errorData: unknown = await response.json()
    if (typeof errorData === 'object' && errorData !== null) {
      return {
        ...(errorData as Record<string, unknown>),
        status: response.status,
      }
    }
  } catch (_error) {
    // Proxies and gateways often return empty or HTML error responses.
  }

  return { status: response.status }
}

const shouldRetryRequestError = (error: unknown) => !(error instanceof HookExecutionError)

export class HttpClient {
  private headers: Record<string, string>
  private baseUrl: string
  private timeoutMs?: number
  private retries: number
  private hooks?: HttpClientHooks
  private signal?: AbortSignal

  constructor(args: {
    baseUrl?: string
    version?: string
    timeoutMs?: number
    retries?: number
    hooks?: HttpClientHooks
    authorization: {
      apiKey: string
    }
  }) {
    const {
      authorization: { apiKey },
      version,
      baseUrl,
      timeoutMs,
      retries,
      hooks,
    } = args

    const headers = {
      'User-Agent': `stashbase/node-sdk/${version ?? VERSION}`,
    } as Record<string, string>

    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`
    }

    this.headers = headers
    this.baseUrl = resolveBaseUrl(baseUrl)
    this.timeoutMs = normalizeTimeoutMs(timeoutMs)
    this.retries = normalizeRetries(retries)
    this.hooks = hooks
  }

  public getHooks(): HttpClientHooks | undefined {
    return this.hooks
  }

  public setHooks(hooks?: HttpClientHooks): void {
    this.hooks = hooks
  }

  public withRequestOptions(options: HttpRequestOptions): HttpClient {
    const client = Object.create(HttpClient.prototype) as HttpClient
    client.headers = this.headers
    client.baseUrl = this.baseUrl
    client.timeoutMs =
      options.timeoutMs === undefined ? this.timeoutMs : normalizeTimeoutMs(options.timeoutMs)
    client.retries = this.retries
    client.hooks = this.hooks
    client.signal = options.signal ?? this.signal
    return client
  }

  private buildUrl(path: string, query?: Query): string {
    let url = `${this.baseUrl}${path ?? ''}`

    if (query) {
      const queryString = Object.keys(query)
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(query[k]))
        .join('&')
      url += '?' + queryString
    }

    return url
  }

  private async triggerBeforeRequest(context: HttpBeforeRequestHookContext): Promise<void> {
    if (!this.hooks?.beforeRequest) {
      return
    }

    try {
      await this.hooks.beforeRequest(context)
    } catch (error) {
      throw this.createHookExecutionError('beforeRequest', error)
    }
  }

  private async triggerAfterResponse(context: HttpAfterResponseHookContext): Promise<void> {
    if (!this.hooks?.afterResponse) {
      return
    }

    try {
      await this.hooks.afterResponse(context)
    } catch (error) {
      throw this.createHookExecutionError('afterResponse', error)
    }
  }

  private async triggerOnError(context: HttpErrorHookContext): Promise<void> {
    if (!this.hooks?.onError) {
      return
    }

    try {
      await this.hooks.onError(context)
    } catch (_hookError) {
      // Keep original request error untouched.
    }
  }

  private createHookExecutionError(hook: HttpHookName, cause: unknown): HookExecutionError {
    return new HookExecutionError(hook, cause)
  }

  private async get<T>(args: {
    path: string
    query?: Query
    timeoutMs?: number
    signal?: AbortSignal
  }): Promise<{ data: T; status: number }> {
    const timeoutMs = args.timeoutMs ?? this.timeoutMs
    const signal = args.signal ?? this.signal
    const url = this.buildUrl(args.path, args.query)
    const hookContext: HttpRequestHookContext = {
      method: 'GET',
      path: args.path,
      url,
      headers: { ...this.headers },
      query: args.query,
      timeoutMs,
      signal,
    }

    try {
      const response = await fetchWithRetry(
        url,
        {
          method: 'GET',
          headers: this.headers,
        },
        {
          retries: this.retries,
          timeoutMs,
          signal,
          beforeAttempt: async () => {
            await this.triggerBeforeRequest(hookContext)
          },
          afterAttemptResponse: async (response) => {
            await this.triggerAfterResponse({
              ...hookContext,
              response,
            })
          },
          shouldRetryError: shouldRetryRequestError,
        }
      )

      if (!response.ok) {
        if (response.status === 503) {
          const error = new Error()
          error.name = 'ServerTemporaryUnavailableError'
          ;(error as Error & { status: number }).status = response.status
          throw error
        }

        throw await createResponseError(response)
      }

      if (response.status === 204) {
        return {
          data: null as T,
          status: response.status,
        }
      }

      const data: unknown = await response.json()
      return {
        data: data as T,
        status: response.status,
      }
    } catch (error) {
      await this.triggerOnError({
        ...hookContext,
        error,
      })
      throw error
    }
  }

  private async delete<T>(args: {
    path: string
    query?: Query
    timeoutMs?: number
    signal?: AbortSignal
  }): Promise<{ data: T; status: number }> {
    const timeoutMs = args.timeoutMs ?? this.timeoutMs
    const signal = args.signal ?? this.signal
    const url = this.buildUrl(args.path, args.query)
    const hookContext: HttpRequestHookContext = {
      method: 'DELETE',
      path: args.path,
      url,
      headers: { ...this.headers },
      query: args.query,
      timeoutMs,
      signal,
    }

    try {
      const response = await fetchWithRetry(
        url,
        {
          method: 'DELETE',
          headers: this.headers,
        },
        {
          retries: this.retries,
          timeoutMs,
          signal,
          beforeAttempt: async () => {
            await this.triggerBeforeRequest(hookContext)
          },
          afterAttemptResponse: async (response) => {
            await this.triggerAfterResponse({
              ...hookContext,
              response,
            })
          },
          shouldRetryError: shouldRetryRequestError,
        }
      )

      if (!response.ok) {
        if (response.status === 503) {
          const error = new Error()
          error.name = 'ServerTemporaryUnavailableError'
          ;(error as Error & { status: number }).status = response.status
          throw error
        }

        throw await createResponseError(response)
      }

      if (response.status === 204) {
        return {
          data: null as T,
          status: response.status,
        }
      }

      const data: unknown = await response.json()
      return {
        data: data as T,
        status: response.status,
      }
    } catch (error) {
      await this.triggerOnError({
        ...hookContext,
        error,
      })
      throw error
    }
  }

  private async put<T>(args: RequestWithData): Promise<{ data: T; status: number }> {
    return await this.requestWithData<T>({
      method: 'PUT',
      path: args.path,
      data: args.data,
      timeoutMs: args.timeoutMs,
      signal: args.signal,
    })
  }

  private async post<T>(args: RequestWithData): Promise<{ data: T; status: number }> {
    return await this.requestWithData<T>({
      method: 'POST',
      path: args.path,
      data: args.data,
      timeoutMs: args.timeoutMs,
      signal: args.signal,
    })
  }

  private async patch<T>(args: RequestWithData): Promise<{ data: T; status: number }> {
    return await this.requestWithData<T>({
      method: 'PATCH',
      path: args.path,
      data: args.data,
      timeoutMs: args.timeoutMs,
      signal: args.signal,
    })
  }

  public async sendApiRequest<T = object, E extends string = string>(args: {
    method: 'GET' | 'DELETE' | 'POST' | 'PATCH' | 'PUT'
    path: string
    data?: RequestData
    query?: Record<string, string | number | boolean>
    timeoutMs?: number
    signal?: AbortSignal
  }): Promise<import('./response').ApiResponse<T, E>> {
    const { method, path, data, query, timeoutMs, signal } = args
    try {
      let response: { data: T; status: number }

      if (method === 'GET' || method === 'DELETE') {
        const m = method === 'GET' ? 'get' : 'delete'
        response = await this[m]<T>({ path, query, timeoutMs, signal })
      } else {
        response = await this.requestWithData<T>({
          method,
          path,
          data,
          timeoutMs,
          signal,
        })
      }

      return responseSuccess(toCamelCase(response.data), response.status)
    } catch (error) {
      if (error instanceof HookExecutionError) {
        return responseFailure<E>(
          {
            code: 'server.connection_failed' as E,
            message: error.message,
            details: error,
          },
          null
        )
      }

      let status: number | null = null

      if (error instanceof Error) {
        const maybeStatus = (error as Error & { status?: unknown }).status
        if (typeof maybeStatus === 'number') {
          status = maybeStatus
        }
      } else if (typeof error === 'object' && error !== null) {
        const withStatus = error as { status?: unknown }
        if (typeof withStatus.status === 'number') {
          status = withStatus.status
        }
      }

      const formattedError = error instanceof Error ? error : toCamelCase(error)
      const apiError = toVaultError(parseError(formattedError)) as ApiError<E>
      return responseFailure<E>(apiError, status)
    }
  }

  private async requestWithData<T>(args: {
    method: 'POST' | 'PATCH' | 'PUT'
    path: string
    data?: RequestData
    timeoutMs?: number
    signal?: AbortSignal
  }): Promise<{ data: T; status: number }> {
    const { method, path, data } = args
    const timeoutMs = args.timeoutMs ?? this.timeoutMs
    const signal = args.signal ?? this.signal
    const url = this.buildUrl(path)

    const formattedData = data ? toSnakeCase(data) : undefined
    // Only declare a JSON body when one is sent; an empty body with this header is rejected by the API
    const headers = formattedData
      ? { ...this.headers, 'Content-Type': 'application/json' }
      : this.headers
    const hookContext: HttpRequestHookContext = {
      method,
      path,
      url,
      headers: { ...headers },
      timeoutMs,
      signal,
      data: formattedData,
    }

    try {
      const response = await fetchWithRetry(
        url,
        {
          method,
          headers,
          body: formattedData ? JSON.stringify(formattedData) : undefined,
        },
        {
          retries: this.retries,
          timeoutMs,
          signal,
          beforeAttempt: async () => {
            await this.triggerBeforeRequest(hookContext)
          },
          afterAttemptResponse: async (response) => {
            await this.triggerAfterResponse({
              ...hookContext,
              response,
            })
          },
          shouldRetryError: shouldRetryRequestError,
        }
      )

      if (!response.ok) {
        if (response.status === 503) {
          const error = new Error()
          error.name = 'ServerTemporaryUnavailableError'
          ;(error as Error & { status: number }).status = response.status
          throw error
        }

        throw await createResponseError(response)
      }

      if (response.status === 204) {
        return {
          data: null as T,
          status: response.status,
        }
      }

      const responseData: unknown = await response.json()
      return {
        data: responseData as T,
        status: response.status,
      }
    } catch (error) {
      await this.triggerOnError({
        ...hookContext,
        error,
      })
      throw error
    }
  }
}

export function createHttpClient(
  args: HttpClientConfig & {
    authorization: {
      apiKey: string
    }
  }
): HttpClient {
  return new HttpClient(args)
}

const normalizeTimeoutMs = (timeoutMs?: number): number => {
  if (typeof timeoutMs !== 'number' || !Number.isFinite(timeoutMs)) {
    return DEFAULT_API_TIMEOUT_MS
  }

  const integerTimeout = Math.trunc(timeoutMs)
  return Math.min(MAX_API_TIMEOUT_MS, Math.max(1, integerTimeout))
}

const normalizeRetries = (retries?: number): number => {
  if (typeof retries !== 'number' || !Number.isFinite(retries)) {
    return DEFAULT_API_RETRIES
  }

  const integerRetries = Math.trunc(retries)
  return Math.min(MAX_API_RETRIES, Math.max(1, integerRetries))
}

const normalizeBaseUrl = (url: string): string => {
  return url.replace(/\/+$/, '')
}

const resolveBaseUrl = (baseUrl?: string): string => {
  if (baseUrl && baseUrl.trim().length > 0) {
    return normalizeBaseUrl(baseUrl.trim())
  }

  const devUrl = __SDK_DEV_API_URL__
  if (typeof devUrl === 'string' && devUrl.trim().length > 0) {
    return normalizeBaseUrl(devUrl)
  }

  return DEFAULT_API_BASE_URL
}
