import { assert, test } from 'vitest'
import { createVaultClient } from '../../../src'

test('returns current authenticated entity details', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.whoami()

  console.log(data)
  console.log(error)

  if (data) {
    const isUser = data.type === 'user'

    if (isUser) {
      console.log('User')
      console.log(data.data)
    } else if (data.type === 'vault_api_key') {
      console.log('Vault API key')
      console.log(data.data)
    } else if (data.type === 'service_account') {
      console.log('Service account')
      console.log(data.data)
    }
  }
})
