import { HttpClient } from '../../../../http/client'
import { ApiResponse } from '../../../../http/response'
import { VaultContextErrorCode } from '../../../../types/errors'
import { LoadVaultOptions } from '../../../../types/vaults'
import { loadSecrets } from '../../../../utils/loadSecrets'
import { vaultPath } from '../../../../utils/vaultTranslation'

export async function loadVault(
  client: HttpClient,
  vault: string,
  options?: LoadVaultOptions
): Promise<ApiResponse<null, VaultContextErrorCode>> {
  return await loadSecrets<VaultContextErrorCode>({
    client,
    path: `${vaultPath(vault)}/secrets`,
    vault,
    options,
  })
}
