import { HttpClient } from '../../../http/client'
import { ApiResponse } from '../../../http/response'
import { GenericApiErrorCode } from '../../../types/errors'
import {
  AuthedServiceAccountData,
  AuthedUserResponse,
  AuthedVaultApiKeyData,
  CurrentAuthResponse,
  Permissions,
} from '../../../types/auth'
import { mapResponse, toVaultId } from '../../../utils/vaultTranslation'

type GetCurrentAuthDetailsErrorCode = GenericApiErrorCode

type ApiVaultApiKeyData = Omit<AuthedVaultApiKeyData, 'vault'> & {
  project: { id: string; name: string }
}

type ApiServiceAccountData = Omit<AuthedServiceAccountData, 'access'> & {
  access: {
    workspace: {
      permissions: Permissions | null
      createdProjectPermissions: Permissions | null
      createdEnvironmentPermissions: Permissions | null
    } | null
    projectCount: number
  } | null
}

type ApiCurrentAuthResponse =
  | AuthedUserResponse
  | { type: 'environment_account'; data: ApiVaultApiKeyData }
  | { type: 'service_account'; data: ApiServiceAccountData }

/** Permissions on environments are left out: a vault has exactly one, which is never shown. */
const toVaultPermissions = (...sources: Array<Permissions | null | undefined>) => {
  const present = sources.filter((source): source is Permissions => !!source)
  if (present.length === 0) return null

  const permissions: Permissions = {}

  for (const source of present) {
    for (const [resource, actions] of Object.entries(source)) {
      if (/^environments?$/.test(resource)) continue

      const name = resource.replace(/^project/, 'vault')
      permissions[name] = [...new Set([...(permissions[name] ?? []), ...actions])]
    }
  }

  return permissions
}

const toCurrentAuth = (auth: ApiCurrentAuthResponse): CurrentAuthResponse => {
  if (auth.type === 'user') return auth

  if (auth.type === 'environment_account') {
    const { id, name, workspace, project, permissions } = auth.data

    return {
      type: 'vault_api_key',
      data: {
        id: id.replace(/^eacc_/, 'vkey_'),
        name,
        workspace,
        vault: { id: toVaultId(project.id), name: project.name },
        permissions: toVaultPermissions(permissions) ?? {},
      },
    }
  }

  const { id, name, workspace, access } = auth.data

  return {
    type: 'service_account',
    data: {
      id,
      name,
      workspace,
      access: access && {
        workspace: access.workspace && {
          permissions: toVaultPermissions(access.workspace.permissions),
          createdVaultPermissions: toVaultPermissions(
            access.workspace.createdProjectPermissions,
            access.workspace.createdEnvironmentPermissions
          ),
        },
        vaultCount: access.projectCount,
      },
    },
  }
}

async function getCurrentAuthDetails(
  client: HttpClient
): Promise<ApiResponse<CurrentAuthResponse, GetCurrentAuthDetailsErrorCode>> {
  const response = await client.sendApiRequest<
    ApiCurrentAuthResponse,
    GetCurrentAuthDetailsErrorCode
  >({
    method: 'GET',
    path: '/v1/whoami',
  })

  return mapResponse(response, toCurrentAuth)
}

export { getCurrentAuthDetails }
