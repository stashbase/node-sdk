import { ApiResponse } from '../../../../http/response'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { GetWebhookErrorCode as SharedGetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type UpdateWebhookStatusArgs = SingleWebhookVaultHandlerArgs<{ enabled: boolean }>

export type UpdateWebhookStatusErrorCode = SharedGetWebhookErrorCode | VaultContextErrorCode

async function updateWebhookStatus(
  args: UpdateWebhookStatusArgs
): Promise<ApiResponse<null, UpdateWebhookStatusErrorCode>> {
  const { client, vault, webhookId, enabled } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}/status`

  return await client.sendApiRequest<null, UpdateWebhookStatusErrorCode>({
    method: 'PATCH',
    path,
    data: { enabled },
  })
}

export { updateWebhookStatus }
