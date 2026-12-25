import { test } from 'vitest'
import { createVaultClient } from '../../../../src'

test('gets vault secret metadata', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.secrets.getMetadata('NAME')

  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data)
  }
})

test('lists vault secret metadata', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.secrets.listMetadata()

  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data)
  }
})
