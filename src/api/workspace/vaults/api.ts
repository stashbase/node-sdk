import {
  invalidVaultName,
  invalidVaultIdentifierError,
  invalidVaultPageSizeError,
  invalidVaultOrderError,
  invalidVaultPageError,
  invalidVaultSearchError,
  invalidVaultSortByError,
  vaultNameUsesIdFormat,
  newVaultNameEqualsOriginal,
  missingPropertiesToUpdateError,
} from '../../../errors'
import { vaultDescriptionTooLongError } from '../../../errors/vaults'
import { HttpClient } from '../../../http/client'
import { LoadVaultOptions } from '../../../types/vaults'
import { responseFailure } from '../../../http/response'
import {
  isResourceIdFormat,
  isValidVaultIdentifier,
  isValidVaultName,
} from '../../../utils/inputValidation'
import { CreateVaultData, createVault } from './handlers/create'
import { deleteVault } from './handlers/delete'
import { loadVault } from './handlers/load'
import { getVault } from './handlers/get'
import { ListVaultsOpts, listVaults } from './handlers/list'
import { updateVault, UpdateVaultData } from './handlers/update'

export class VaultsAPI {
  private httpClient: HttpClient

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient
  }

  /**
   * Retrieves a single vault by its name or ID.
   * @param vaultIdentifier - The name or ID of the vault to retrieve.
   * @returns A promise that resolves to the vault object or an error response.
   */
  async get(vaultIdentifier: string) {
    if (!isValidVaultIdentifier(vaultIdentifier)) {
      const error = invalidVaultIdentifierError
      return responseFailure(error)
    }

    return await getVault(this.httpClient, vaultIdentifier)
  }

  /**
   * Loads the secrets of a vault and injects them into the process.
   * @param vaultIdentifier - The name or ID of the vault to load.
   * @param options - Additional options for loading the vault.
   * @returns A promise that resolves to null if successful or an error response.
   */
  async load(vaultIdentifier: string, options?: LoadVaultOptions) {
    if (!isValidVaultIdentifier(vaultIdentifier)) {
      const error = invalidVaultIdentifierError
      return responseFailure(error)
    }

    return await loadVault(this.httpClient, vaultIdentifier, options)
  }

  /**
   * Loads the secrets of a vault and injects them into the process, throwing an error if it fails.
   * @param vaultIdentifier - The name or ID of the vault to load.
   * @param options - Additional options for loading the vault.
   * @throws ApiErrorCode when loading fails.
   */
  async loadOrThrow(vaultIdentifier: string, options?: LoadVaultOptions) {
    const { error } = await this.load(vaultIdentifier, options)

    if (error) {
      throw error
    }
  }

  /**
   * Lists all vaults, optionally filtered by the provided options.
   * @param options - Optional parameters to filter or paginate the list of vaults.
   * @returns A promise that resolves to an array of vault objects or an error response.
   */
  async list(options?: ListVaultsOpts) {
    if (options) {
      if (options.page) {
        const page = options.page

        if (page <= 0 || page > 1000 || typeof page !== 'number') {
          const error = invalidVaultPageError
          return responseFailure(error)
        }
      }

      if (options.pageSize) {
        const pageSize = options.pageSize

        if (pageSize < 2 || pageSize > 1000 || typeof pageSize !== 'number') {
          const error = invalidVaultPageSizeError
          return responseFailure(error)
        }
      }

      if (options.sortBy) {
        const sortBy = options.sortBy

        if (sortBy !== 'name' && sortBy !== 'createdAt' && sortBy !== 'updatedAt') {
          const error = invalidVaultSortByError
          return responseFailure(error)
        }
      }

      if (options.order) {
        const order = options.order

        if (order !== 'asc' && order !== 'desc') {
          const error = invalidVaultOrderError
          return responseFailure(error)
        }
      }

      if (options.search) {
        const search = options.search

        if (!isValidVaultName(search)) {
          const error = invalidVaultSearchError
          return responseFailure(error)
        }
      }
    }

    return await listVaults(this.httpClient, options)
  }

  /**
   * Creates a new vault with the provided data.
   * @param data - The data for creating a new vault, including the vault name.
   * @returns A promise that resolves to the created vault object or an error response.
   */
  async create(data: CreateVaultData) {
    const { name } = data
    const valid = isValidVaultName(name)

    if (!valid) {
      const error = invalidVaultName
      return responseFailure(error)
    }

    const nameHasIdFormat = isResourceIdFormat('vault', name)

    if (nameHasIdFormat) {
      const error = vaultNameUsesIdFormat
      return responseFailure(error)
    }

    if (data.description && data.description.length > 255) {
      const error = vaultDescriptionTooLongError
      return responseFailure(error)
    }

    return await createVault(this.httpClient, data)
  }

  /**
   * Updates a vault by its name or ID.
   * @param args - The arguments for updating a vault, including the vault name or ID.
   * @returns A promise that resolves to null on successful update or an error response.
   */
  async update(vaultIdentifier: string, data: UpdateVaultData) {
    const { name, description } = data

    if (data.name === undefined && data.description === undefined) {
      const error = missingPropertiesToUpdateError
      return responseFailure(error)
    }

    const invaliIdentifier = !isValidVaultIdentifier(vaultIdentifier)

    if (invaliIdentifier) {
      const error = invalidVaultIdentifierError
      return responseFailure(error)
    }

    if (name) {
      if (!isValidVaultName(name)) {
        const error = invalidVaultName
        return responseFailure(error)
      }

      const newNameHasIdFormat = isResourceIdFormat('vault', name)

      if (newNameHasIdFormat) {
        const error = vaultNameUsesIdFormat
        return responseFailure(error)
      }

      if (!newNameHasIdFormat && name === vaultIdentifier) {
        const error = newVaultNameEqualsOriginal
        return responseFailure(error)
      }
    }

    if (description && description.length > 255) {
      const error = vaultDescriptionTooLongError
      return responseFailure(error)
    }

    return await updateVault(this.httpClient, vaultIdentifier, data)
  }

  /**
   * Deletes a vault by its name or ID.
   * @param vaultIdentifier - The name or ID of the vault to remove.
   * @returns A promise that resolves to null on successful deletion or an error response.
   */
  async delete(vaultIdentifier: string) {
    const invaliIdentifier = !isValidVaultIdentifier(vaultIdentifier)

    if (invaliIdentifier) {
      const error = invalidVaultIdentifierError
      return responseFailure(error)
    }

    return await deleteVault(this.httpClient, vaultIdentifier)
  }
}
