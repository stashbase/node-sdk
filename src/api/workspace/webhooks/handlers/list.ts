import { ApiResponse } from '../../../../http/response'
import { ListWebhooksOptions, ListWebhooksResponse } from '../../../../types/webhooks'
import { VaultContextErrorCode } from '../../../../types/errors'
import { VaultHandlerArgs } from '../../../../types/arguments'
import { InvalidWebhookIdErrorCode } from '../../../../types/errors/webhooks'
import {
  InvalidWebhookOrderErrorCode,
  InvalidWebhookSortByErrorCode,
} from '../../../../types/errors/webhooks'
import { stringToSnakeCase } from '../../../../utils/serializer'
import { vaultPath } from '../../../../utils/vaultTranslation'

export type ListWebhooksErrorCode =
  | VaultContextErrorCode
  | InvalidWebhookIdErrorCode
  | InvalidWebhookSortByErrorCode
  | InvalidWebhookOrderErrorCode

async function listWebhooks(
  args: VaultHandlerArgs<{ options?: ListWebhooksOptions }>
): Promise<ApiResponse<ListWebhooksResponse, ListWebhooksErrorCode>> {
  const { client, vault, options } = args
  const path = `${vaultPath(vault)}/webhooks`
  const query: Record<string, string | number | boolean> = {}

  if (options?.sortBy) {
    query.sort_by = stringToSnakeCase(options.sortBy)
  }

  if (options?.order) {
    query.order = options.order
  }

  return await client.sendApiRequest<ListWebhooksResponse, ListWebhooksErrorCode>({
    method: 'GET',
    path,
    query: Object.keys(query).length > 0 ? query : undefined,
  })
}

export { listWebhooks }
