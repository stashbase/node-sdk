export interface Vault {
  /** The unique identifier of the vault. */
  id: string
  /** The datetime when the vault was created. */
  createdAt: string
  /** The datetime when the vault was last updated. Initially equals `createdAt`. */
  updatedAt: string
  /** The unique name of the vault. */
  name: string
  /** The description of the vault, can be null. */
  description: string | null
  /** User access level to the vault, only for personal authentication. */
  accessLevel?: 'full' | 'scoped'
}

/** The vault that a vault API key belongs to. */
export interface CurrentVault {
  /** The unique identifier of the vault. */
  id: string
  /** The name of the vault. */
  name: string
  /** The datetime when the vault was created. */
  createdAt: string
  /** The datetime when the vault was last updated. Initially equals `createdAt`. */
  updatedAt: string
  /** The number of secrets in the vault. */
  secretCount: number
}

export type LoadVaultOptions = {
  /** Print informational logs about loading the vault. Disabled by default. */
  verbose?: boolean
  /** Specifies how to print the loaded secrets. */
  printSecrets?: 'name' | 'masked' | 'none'
  /** Expand all referred secrets to their values. */
  expandRefs?: boolean
}
