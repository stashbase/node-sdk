import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('deletes vault webhook by id', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { error } = await client.webhooks.delete(vaultTestConfig.webhookId)

  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('Data:\n')
  }
})
