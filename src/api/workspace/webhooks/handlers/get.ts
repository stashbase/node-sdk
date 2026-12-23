import { HttpClient } from '../../../../http/client'
import { Webhook } from '../../../../types/webhooks'
import { ApiResponse } from '../../../../http/response'
import { GetWebhookErrorCode as SharedGetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type GetWebhookErrorCode = SharedGetWebhookErrorCode | VaultContextErrorCode

async function getWebhook<T extends boolean>(args: {
  client: HttpClient
  vault: string
  webhookId: string
  includeSecret?: T
}): Promise<
  ApiResponse<Webhook & { signingSecret: T extends true ? string : undefined }, GetWebhookErrorCode>
> {
  const { client, vault, webhookId, includeSecret } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}`

  return await client.sendApiRequest<
    Webhook & { signingSecret: T extends true ? string : undefined },
    GetWebhookErrorCode
  >({
    method: 'GET',
    path,
    query: includeSecret === true ? { include_secret: true } : undefined,
  })
}

export { getWebhook }
