import { assert, test } from 'vitest'
import { createVaultClient } from '../../../src'

test('returns vault details with vault api key', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.vault.get()

  assert.equal(error, null)

  if (data) {
    console.log(data)
  }
})
