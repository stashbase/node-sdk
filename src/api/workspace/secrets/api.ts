import { invalidVaultIdentifierError } from '../../../errors'
import {
  invalidSecretNameError,
  invalidSecretNamesError,
  noDataProvidedError,
  searchRequiresNameOrValueError,
  searchSecretNameAndValueMutuallyExclusiveError,
} from '../../../errors/secrets'
import { HttpClient } from '../../../http/client'
import { ApiResponse, responseFailure } from '../../../http/response'
import { VaultContextErrorCode } from '../../../types/errors'
import {
  GetSecretErrorCode,
  ListExcludeSecretsErrorCode,
  ListSecretsErrorCode,
  ListOnlySecretsErrorCode,
  SearchSecretsErrorCode,
} from '../../../types/errors/secrets'
import {
  SecretName,
  CreateSecretsItem,
  GetSecretOptions,
  GetSecretMetadataResponse,
  ListSecretsOptions,
  ListSecretsMetadataResponse,
  SearchSecretsOptions,
  SearchSecretsResponse,
  UpsertSecretsItem,
  UpdateSecretsItem,
  ListSecretsResponse,
} from '../../../types/secrets'
import {
  formatSecretsInputArray,
  isValidVaultIdentifier,
  isValidSecretName,
  validateCreateSecretsInput,
  validateSecretNames,
  validateSetSecretsInput,
  validateUpdateSecretsInput,
} from '../../../utils/inputValidation'
import { createSecrets } from './handlers/create'
import { deleteSecrets } from './handlers/delete'
import { deleteAllSecrets } from './handlers/deleteAll'
import { getSecret } from './handlers/get'
import { getSecretMetadata } from './handlers/getMetadata'
import { listSecrets } from './handlers/list'
import { listSecretsMetadata } from './handlers/listMetadata'
import { searchSecrets } from './handlers/search'
import { setSecrets } from './handlers/set'
import { updateSecrets } from './handlers/update'

export class SecretsAPI {
  private httpClient: HttpClient
  public vault: string

  public constructor(httpClient: HttpClient, vault: string) {
    this.httpClient = httpClient
    this.vault = vault
  }

  private getHandlerArgs() {
    return { client: this.httpClient, vault: this.vault }
  }

  private validateIdentifier() {
    const { vault } = this

    if (!isValidVaultIdentifier(vault)) {
      const error = invalidVaultIdentifierError
      return error
    }
  }

  /**
   * Retrieves a single secret by its name from a specific vault.
   *
   * @param name - The name of the secret to retrieve.
   * @param options - Optional parameters for retrieving the secret.
   * @returns A promise that resolves to the secret object or an error response.
   */
  async get(name: SecretName, options?: GetSecretOptions) {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    if (!isValidSecretName(name)) {
      const error = invalidSecretNameError()
      return responseFailure(error)
    }

    return await getSecret({ name, options, ...this.getHandlerArgs() })
  }

  /**
   * Retrieves operational metadata for a single secret.
   *
   * @param name - The name of the secret.
   * @returns A promise that resolves to secret metadata or an error response.
   */
  async getMetadata(
    name: SecretName
  ): Promise<ApiResponse<GetSecretMetadataResponse, GetSecretErrorCode | VaultContextErrorCode>> {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    if (!isValidSecretName(name)) {
      const error = invalidSecretNameError()
      return responseFailure(error)
    }

    return await getSecretMetadata({ name, ...this.getHandlerArgs() })
  }

  /**
   * Lists operational metadata for all visible secrets in a vault.
   *
   * @returns A promise that resolves to a metadata list or an error response.
   */
  async listMetadata(): Promise<
    ApiResponse<ListSecretsMetadataResponse, ListSecretsErrorCode | VaultContextErrorCode>
  > {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    return await listSecretsMetadata({ ...this.getHandlerArgs() })
  }

  /**
   * Lists all secrets for a specific vault.
   *
   * @param options - Optional parameters for listing secrets.
   * @returns A promise that resolves to an array of secret objects or an error response.
   */
  async list(options?: ListSecretsOptions) {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    return await listSecrets({ ...this.getHandlerArgs(), options })
  }

  /**
   * Searches secrets in a specific vault by exact name or value.
   *
   * @param options - Search options equivalent to CLI `secrets search`.
   * @returns A promise that resolves to searched secrets or an error response.
   */
  async searchSecrets(
    options: SearchSecretsOptions
  ): Promise<ApiResponse<SearchSecretsResponse, SearchSecretsErrorCode | VaultContextErrorCode>> {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    const name = options?.name
    const value = options?.value

    if (!name && !value) {
      const error = searchRequiresNameOrValueError(['name', 'value'])
      return responseFailure(error)
    }

    if (name && value) {
      const error = searchSecretNameAndValueMutuallyExclusiveError()
      return responseFailure(error)
    }

    if (name && !isValidSecretName(name)) {
      const error = invalidSecretNameError()
      return responseFailure(error)
    }

    return await searchSecrets({ client: this.httpClient, vault: this.vault, options })
  }

  /**
   * Lists specific secrets for a vault.
   *
   * @param only - An array of secret names to retrieve.
   * @param options - Optional parameters for listing secrets.
   * @returns A promise that resolves to an array of specified secret objects or an error response.
   */
  async listOnly(
    only: SecretName[],
    options?: ListSecretsOptions
  ): Promise<ApiResponse<ListSecretsResponse, ListOnlySecretsErrorCode | VaultContextErrorCode>> {
    const identifierValidationError = this.validateIdentifier()
    if (identifierValidationError) return responseFailure(identifierValidationError)

    if (!Array.isArray(only) || only.length === 0) {
      const error = noDataProvidedError()
      return responseFailure(error)
    }

    const { invalidSecretNames } = validateSecretNames(only)

    if (invalidSecretNames.length > 0) {
      const error = invalidSecretNamesError(invalidSecretNames)
      return responseFailure(error)
    }

    return await listSecrets({ ...this.getHandlerArgs(), only, options })
  }

  /**
   * Lists secrets for a vault, excluding secrets with specified names.
   *
   * @param exclude - An array of secret names to exclude from the response.
   * @param options - Optional parameters for listing secrets.
   * @returns A promise that resolves to an array of secret objects (excluding specified names) or an error response.
   */
  async listExclude(
    exclude: SecretName[],
    options?: ListSecretsOptions
  ): Promise<ApiResponse<ListSecretsResponse, ListExcludeSecretsErrorCode | VaultContextErrorCode>> {
    const validationError = this.validateIdentifier()
    if (validationError) return responseFailure(validationError)

    if (!Array.isArray(exclude) || exclude.length === 0) {
      const error = noDataProvidedError()
      return responseFailure(error)
    }

    const { invalidSecretNames } = validateSecretNames(exclude)

    if (invalidSecretNames.length > 0) {
      const error = invalidSecretNamesError(invalidSecretNames)
      return responseFailure(error)
    }

    return await listSecrets({ ...this.getHandlerArgs(), exclude, options })
  }

  /**
   * Creates new secrets in a specific vault.
   *
   * @param data - The secret data to create.
   * @returns A promise that resolves to an object containing the count of created secrets and any duplicate names, or an error response.
   */
  async create(data: CreateSecretsItem[]) {
    const formattedData = formatSecretsInputArray(data)
    const validationError = validateCreateSecretsInput(formattedData)
    if (validationError) return responseFailure(validationError)

    if (validationError) {
      return responseFailure(validationError)
    }

    return await createSecrets({ ...this.getHandlerArgs(), data: formattedData })
  }

  /**
   * Upserts secrets in a specific vault, creating missing ones and overwriting existing ones with the same names.
   *
   * @param data - The secret data to upsert.
   * @returns A promise that resolves to null on success or an error response.
   */
  async upsert(data: UpsertSecretsItem[]) {
    const identifierValidationError = this.validateIdentifier()
    if (identifierValidationError) return responseFailure(identifierValidationError)

    const formattedData = formatSecretsInputArray(data)
    const validationError = validateSetSecretsInput(formattedData)

    if (validationError) {
      return responseFailure(validationError)
    }

    return await setSecrets({ ...this.getHandlerArgs(), data: formattedData })
  }

  /**
   * Updates existing secrets in a specific vault.
   *
   * @param data - The secret data to update.
   * @returns A promise that resolves to an object containing the count of updated secrets and any names not found, or an error response.
   */
  async update(data: UpdateSecretsItem[]) {
    const identifierValidationError = this.validateIdentifier()
    if (identifierValidationError) return responseFailure(identifierValidationError)

    const formattedData = formatSecretsInputArray(data)
    const validationError = validateUpdateSecretsInput(formattedData)

    if (validationError) {
      return responseFailure(validationError)
    }

    return await updateSecrets({ ...this.getHandlerArgs(), data: formattedData })
  }

  /**
   * Deletes specific secrets from a vault.
   *
   * @param names - An array of secret names to remove.
   * @returns A promise that resolves to an object containing the count of deleted secrets and any names not found, or an error response.
   */
  async delete(names: SecretName[]) {
    const identifierValidationError = this.validateIdentifier()
    if (identifierValidationError) return responseFailure(identifierValidationError)

    if (names.length === 0) {
      const error = noDataProvidedError()
      return responseFailure(error)
    }

    const { invalidSecretNames } = validateSecretNames(names)

    if (invalidSecretNames.length > 0) {
      const error = invalidSecretNamesError(invalidSecretNames)
      return responseFailure(error)
    }

    return await deleteSecrets({ ...this.getHandlerArgs(), names })
  }

  /**
   * Deletes all secrets from a specific vault.
   *
   * @returns A promise that resolves to an object containing the count of deleted secrets, or an error response.
   */
  async deleteAll() {
    const identifierValidationError = this.validateIdentifier()
    if (identifierValidationError) return responseFailure(identifierValidationError)

    return await deleteAllSecrets(this.getHandlerArgs())
  }
}
