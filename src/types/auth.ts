// Base workspace type shared across all auth types
export type WorkspaceData<R extends boolean> = {
  id: string
  slug: string
  name: string
} & (R extends true ? { userRole: string } : Record<string, never>)

// User authentication type
export type AuthedUserData = {
  id: string
  email: string
  fullName: string
  displayName: string | null
  workspace: WorkspaceData<true>
}

export type AuthedUserResponse = {
  type: 'user'
  data: AuthedUserData
}

export type Permissions = Record<string, string[]>

// Vault API key authentication type
export type AuthedVaultApiKeyData = {
  id: string
  name: string
  workspace: WorkspaceData<false>
  vault: {
    id: string
    name: string
  }
  permissions: Permissions
}

export type AuthedVaultApiKeyResponse = {
  type: 'vault_api_key'
  data: AuthedVaultApiKeyData
}

// Service account authentication type
export type AuthedServiceAccountData = {
  id: string
  name: string
  workspace: WorkspaceData<false>
  access: {
    workspace: {
      permissions: Permissions | null
      createdVaultPermissions: Permissions | null
    } | null
    vaultCount: number
  } | null
}

export type AuthedServiceAccountResponse = {
  type: 'service_account'
  data: AuthedServiceAccountData
}

// The main union type that represents all possible auth responses
export type CurrentAuthResponse =
  | AuthedUserResponse
  | AuthedVaultApiKeyResponse
  | AuthedServiceAccountResponse
