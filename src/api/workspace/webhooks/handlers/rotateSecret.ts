import { ApiResponse } from '../../../../http/response'
import { WebhookSigningSecret } from '../../../../types/webhooks'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { GetWebhookErrorCode as SharedGetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type RotateWebhookSigningSecretArgs = SingleWebhookVaultHandlerArgs<undefined>
export type RotateWebhookSigningSecretErrorCode = SharedGetWebhookErrorCode | VaultContextErrorCode

async function rotateWebhookSigningSecret(
  args: RotateWebhookSigningSecretArgs
): Promise<ApiResponse<WebhookSigningSecret, RotateWebhookSigningSecretErrorCode>> {
  const { client, vault, webhookId } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}/signing-secret`

  return await client.sendApiRequest<WebhookSigningSecret, RotateWebhookSigningSecretErrorCode>({
    method: 'POST',
    path,
  })
}

export { rotateWebhookSigningSecret }
