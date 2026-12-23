import { ApiResponse } from '../../../../http/response'
import { CreateWebhookErrorCode as SharedCreateWebhookErrorCode } from '../../../../types/errors/webhooks'
import { CreateWebhookData } from '../../../../types/webhooks'
import { WebhookWithSigningSecret } from '../../../../types/webhooks'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type CreateWebhookArgs = VaultHandlerArgs<{
  data: CreateWebhookData
}>

type CreateWebhookErrorCode = SharedCreateWebhookErrorCode | VaultContextErrorCode

async function createWebhook(
  args: CreateWebhookArgs
): Promise<ApiResponse<WebhookWithSigningSecret, CreateWebhookErrorCode>> {
  const { client, vault, data } = args
  const path = `${vaultPath(vault)}/webhooks`

  return await client.sendApiRequest<WebhookWithSigningSecret, CreateWebhookErrorCode>({
    method: 'POST',
    path,
    data,
  })
}

export { createWebhook }
