import { assert, test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('loads authenticated vault secrets into process.env', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  await client.vault.load({
    printSecrets: 'masked',
  })
})
