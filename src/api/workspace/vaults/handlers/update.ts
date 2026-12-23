import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import {
  InvalidVaultIdentifierErrorCode,
  InvalidNewVaultNameErrorCode,
  InvalidVaultNameErrorCode,
  NewVaultNameEqualsOriginalErrorCode,
  VaultAlreadyExistsErrorCode,
  VaultDescriptionTooLongErrorCode,
  VaultLimitReachedErrorCode,
  VaultNameUsesIdFormatErrorCode,
} from '../../../../types/errors/vaults'
import { AtLeastOne } from '../../../../types/util'
import { GenericApiErrorCode, MissingPropertiesToUpdateErrorCode } from '../../../../types/errors'

type UpdateVaultErrorCode =
  | GenericApiErrorCode
  | MissingPropertiesToUpdateErrorCode
  | NewVaultNameEqualsOriginalErrorCode
  | InvalidVaultIdentifierErrorCode
  | InvalidNewVaultNameErrorCode
  | InvalidVaultNameErrorCode
  | VaultAlreadyExistsErrorCode
  | VaultLimitReachedErrorCode
  | VaultNameUsesIdFormatErrorCode
  | VaultDescriptionTooLongErrorCode

export type UpdateVaultData = AtLeastOne<{
  /** The new name of the vault. */
  name: string
  /** The new description of the vault. */
  description: string | null
}>

export async function updateVault(
  client: HttpClient,
  vaultIdentifier: string,
  data: UpdateVaultData
): Promise<ApiResponse<null, UpdateVaultErrorCode>> {
  return await client.sendApiRequest<null, UpdateVaultErrorCode>({
    method: 'PATCH',
    path: `/v1/projects/${vaultIdentifier}`,
    data,
  })
}
