import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { GenericApiErrorCode } from '../../../../types/errors'
import {
  InvalidVaultPageSizeErrorCode,
  InvalidVaultOrderErrorCode,
  InvalidVaultPageNumberErrorCode,
  InvalidVaultSearchErrorCode,
  InvalidVaultSortByErrorCode,
} from '../../../../types/errors/vaults'
import { PaginationMetadata } from '../../../../types/pagination'
import { Vault } from '../../../../types/vaults'
import { stringToSnakeCase } from '../../../../utils/serializer'
import { ApiVault, mapResponse, toVault } from '../../../../utils/vaultTranslation'

export type ListVaultsOpts = {
  /** The current page number (min 1, max 1000, default 1). */
  page?: number
  /** The number of items per page (min 2, max 30, default 10). */
  pageSize?: number
  /** The field to sort by. */
  sortBy?: 'name' | 'createdAt' | 'updatedAt'
  /** Whether to sort in ascending or descending order, default: 'asc'. */
  order?: 'asc' | 'desc'
  /** A search query (min 2, max 40 characters). */
  search?: string
}

type ListVaultsResponse = {
  data: Array<Vault>
  pagination: PaginationMetadata
}

type ApiListVaultsResponse = {
  data: Array<ApiVault>
  pagination: PaginationMetadata
}

type ListVaultsErrorCode =
  | GenericApiErrorCode
  | InvalidVaultPageNumberErrorCode
  | InvalidVaultPageSizeErrorCode
  | InvalidVaultSortByErrorCode
  | InvalidVaultOrderErrorCode
  | InvalidVaultSearchErrorCode

export async function listVaults(
  client: HttpClient,
  options?: ListVaultsOpts
): Promise<ApiResponse<ListVaultsResponse, ListVaultsErrorCode>> {
  const query: Record<string, string | number | boolean> = {}

  if (options?.page) {
    query.page = options.page
  }

  if (options?.pageSize) {
    query.page_size = options.pageSize
  }

  if (options?.search) {
    query.search = options.search
  }

  if (options?.sortBy) {
    query.sort_by = stringToSnakeCase(options.sortBy)
  }

  if (options?.order) {
    query.order = options.order
  }

  const response = await client.sendApiRequest<ApiListVaultsResponse, ListVaultsErrorCode>({
    method: 'GET',
    path: `/v1/projects`,
    query: Object.keys(query).length > 0 ? query : undefined,
  })

  return mapResponse(response, ({ data, pagination }) => ({ data: data.map(toVault), pagination }))
}
