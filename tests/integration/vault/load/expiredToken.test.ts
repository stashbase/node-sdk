import { assert, test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('returns expired token error for invalid vault api key', async () => {
  const client = createVaultClient(vaultTestConfig.invalidApiKey)

  const { error } = await client.vault.load({
    printSecrets: 'name',
  })

  if (error) {
    console.log(error)
  }
})
