import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('lists vault webhook logs', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.webhooks.listLogs(vaultTestConfig.webhookId, {
    pageSize: 30,
  })

  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data)
  }
})
