import { test } from 'vitest'
import { createVaultClient } from '../../../../src'
import { vaultTestConfig } from '../vaultTestConfig'

test('updates vault secrets', async () => {
  const client = createVaultClient(vaultTestConfig.invalidApiKey)

  const { data, error } = await client.secrets.update([
    {
      name: 'NAME',
      newName: 'NEW_NAME',
    },
  ])

  if (error) {
    const { code, details } = error
    console.log('Error: ', error)
    console.log(code)
  } else {
    console.log('Data:\n')
    console.log(data)

    console.log('updatedCount: ', data?.updatedCount)
    console.log('notFoundSecrets: ', data?.notFoundSecrets)
  }
})
