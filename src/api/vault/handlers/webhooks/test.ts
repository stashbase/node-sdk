import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { TestWebhookResponse } from '../../../../types/webhooks'
import { TestWebhookErrorCode } from '../../../../types/errors/webhooks'

async function testWebhook(
  client: HttpClient,
  webhookId: string
): Promise<ApiResponse<TestWebhookResponse, TestWebhookErrorCode>> {
  return await client.sendApiRequest<TestWebhookResponse, TestWebhookErrorCode>({
    method: 'POST',
    path: `/v1/environment/webhooks/${webhookId}/test`,
  })
}

export { testWebhook }
