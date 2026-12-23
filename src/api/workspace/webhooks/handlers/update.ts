import { ApiResponse } from '../../../../http/response'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { UpdateWebhookErrorCode as SharedUpdateWebhookErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { UpdateWebhookData } from '../../../../types/webhooks'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type UpdateWebhookArgs = SingleWebhookVaultHandlerArgs<{
  data: UpdateWebhookData
}>

export type UpdateWebhookErrorCode = SharedUpdateWebhookErrorCode | VaultContextErrorCode

async function updateWebhook(
  args: UpdateWebhookArgs
): Promise<ApiResponse<null, UpdateWebhookErrorCode>> {
  const { client, vault, webhookId, data } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}`

  return await client.sendApiRequest<null, UpdateWebhookErrorCode>({
    method: 'PATCH',
    path,
    data,
  })
}

export { updateWebhook }
