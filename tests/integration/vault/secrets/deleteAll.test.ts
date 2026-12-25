import { test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('deletes all vault secrets', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.secrets.deleteAll()
  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log(data)
  }
})
