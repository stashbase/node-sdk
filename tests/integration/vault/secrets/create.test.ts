import { test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('creates vault secrets', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.secrets.create([
    {
      name: 'KEY',
      value: 'value',
      comment: 'comment',
    },
  ])
  if (error) {
    const { code } = error
    console.log('Error: ', error)
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data)
  }
})
