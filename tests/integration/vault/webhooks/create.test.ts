import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('creates vault webhook', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.webhooks.create({
    url: vaultTestConfig.webhookUrl,
    enabled: true,
  })

  if (error) {
    console.log(error)
  } else {
    console.log('Data:\n')
    console.log(data)
  }
})
