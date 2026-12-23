import { ApiResponse } from '../../../../http/response'
import { TestWebhookResponse } from '../../../../types/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { GetWebhookErrorCode as SharedGetWebhookErrorCode } from '../../../../types/errors/webhooks'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type TestWebhookArgs = SingleWebhookVaultHandlerArgs<undefined>

export type TestWebhookErrorCode = SharedGetWebhookErrorCode | VaultContextErrorCode

async function testWebhook(
  args: TestWebhookArgs
): Promise<ApiResponse<TestWebhookResponse, TestWebhookErrorCode>> {
  const { client, vault, webhookId } = args
  const path = `${vaultPath(vault)}/webhooks/${webhookId}/test`

  return await client.sendApiRequest<TestWebhookResponse, TestWebhookErrorCode>({
    method: 'POST',
    path,
  })
}

export { testWebhook }
