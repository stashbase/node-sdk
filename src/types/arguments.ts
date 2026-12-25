import { HttpClient } from '../http/client'

export type VaultHandlerArgs<T extends Record<string, unknown> | undefined> = T extends undefined
  ? { client: HttpClient; vault: string }
  : { client: HttpClient; vault: string } & T

export type SingleWebhookVaultHandlerArgs<T extends Record<string, unknown> | undefined> = {
  client: HttpClient
  /** The ID of the webhook. */
  webhookId: string
} & VaultHandlerArgs<T>

export type SingleWebhookArgs<T extends Record<string, unknown> | undefined> = {
  /** The ID of the webhook. */
  webhookId: string
} & T
