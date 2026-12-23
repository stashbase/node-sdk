import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('rotates vault webhook signing secret', async () => {
  const client = createVaultClient(process.env.VITE_TEST_VAULT_API_KEY as string)

  const { data, error } = await client.webhooks.rotateSigningSecret(vaultTestConfig.webhookId)

  if (error) {
    const { code } = error
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data?.signingSecret)
  }
})
