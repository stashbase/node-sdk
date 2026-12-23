import { ApiResponse } from '../../../../http/response'
import { WebhookSigningSecret } from '../../../../types/webhooks'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { GetWebhookErrorCode as SharedGetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type GetWebhookSigningSecretArgs = SingleWebhookVaultHandlerArgs<undefined>
export type GetWebhookSigningSecretErrorCode = SharedGetWebhookErrorCode | VaultContextErrorCode

async function getWebhookSigningSecret(
  args: GetWebhookSigningSecretArgs
): Promise<ApiResponse<WebhookSigningSecret, GetWebhookSigningSecretErrorCode>> {
  const { client, vault, webhookId } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}/signing-secret`

  return await client.sendApiRequest<WebhookSigningSecret, GetWebhookSigningSecretErrorCode>({
    method: 'GET',
    path,
  })
}

export { getWebhookSigningSecret }
