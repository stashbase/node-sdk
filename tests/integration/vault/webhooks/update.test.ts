import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('updates vault webhook', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.webhooks.update(vaultTestConfig.webhookId, {
    url: vaultTestConfig.webhookUrl,
    description: vaultTestConfig.webhookDescription,
  })

  if (error) {
    const { code } = error
    console.log(code)
  }
})
