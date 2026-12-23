import { ApiResponse } from '../../../../http/response'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { WebhookLogDetails } from '../../../../types/webhooks'
import { GetWebhookLogErrorCode as SharedGetWebhookLogErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type GetWebhookLogErrorCode = SharedGetWebhookLogErrorCode | VaultContextErrorCode

async function getWebhookLog(
  args: SingleWebhookVaultHandlerArgs<{ webhookLogId: string }>
): Promise<ApiResponse<WebhookLogDetails, GetWebhookLogErrorCode>> {
  const { client, vault, webhookId, webhookLogId } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}/logs/${webhookLogId}`

  return await client.sendApiRequest<WebhookLogDetails, GetWebhookLogErrorCode>({
    method: 'GET',
    path,
  })
}

export { getWebhookLog }
