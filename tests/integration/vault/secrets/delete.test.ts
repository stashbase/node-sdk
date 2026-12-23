import { test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('deletes vault secret by name', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.secrets.delete(['NAME'])
  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('deletedCount: ', data?.deletedCount)
    console.log('notFoundSecrets: ', data?.notFoundSecrets)
  }
})
