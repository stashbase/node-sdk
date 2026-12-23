import { GetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type DeleteWebhookArgs = SingleWebhookVaultHandlerArgs<undefined>
export type DeleteWebhookErrorCode = GetWebhookErrorCode | VaultContextErrorCode

async function deleteWebhook(
  args: DeleteWebhookArgs
): Promise<ApiResponse<null, DeleteWebhookErrorCode>> {
  const { client, vault, webhookId } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}`

  return await client.sendApiRequest<null, DeleteWebhookErrorCode>({
    method: 'DELETE',
    path,
  })
}

export { deleteWebhook }
