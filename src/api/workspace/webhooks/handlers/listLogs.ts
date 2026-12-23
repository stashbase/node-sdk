import { ApiResponse } from '../../../../http/response'
import { ListWebhookLogsResponse } from '../../../../types/webhooks'
import { ListWebhookLogsErrorCode as SharedListWebhookLogsErrorCode } from '../../../../types/errors/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { SingleWebhookVaultHandlerArgs } from '../../../../types/arguments'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type ListWebhookLogsOptions = {
  /** The page number. */
  page?: number
  /** The number of items per page. */
  pageSize?: number
}

export type ListWebhookLogsErrorCode = SharedListWebhookLogsErrorCode | VaultContextErrorCode

async function listWebhookLogs(
  args: SingleWebhookVaultHandlerArgs<{ options?: ListWebhookLogsOptions }>
): Promise<ApiResponse<ListWebhookLogsResponse, ListWebhookLogsErrorCode>> {
  const { client, webhookId, vault, options } = args

  const query: Record<string, string | number> = {}

  if (options?.page) {
    query.page = options.page
  }

  if (options?.pageSize) {
    query.page_size = options.pageSize
  }

  const path = `${vaultPath(vault)}/webhooks/${webhookId}/logs`

  return await client.sendApiRequest<ListWebhookLogsResponse, ListWebhookLogsErrorCode>({
    method: 'GET',
    path,
    query,
  })
}

export { listWebhookLogs }
