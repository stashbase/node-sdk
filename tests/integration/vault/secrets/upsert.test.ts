import { test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('upserts vault secrets', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { error } = await client.secrets.upsert([
    {
      name: 'NAME',
      value: 'value',
      comment: null,
    },
  ])
  if (error) {
    const { code } = error
    console.log('Error: ', error)
    console.log(code)
  }
})
