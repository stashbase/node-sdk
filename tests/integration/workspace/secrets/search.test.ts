import { test } from 'vitest'
import { createWorkspaceClient } from '../../../../src'
import { workspaceTestConfig } from '../workspaceTestConfig'

test('searches secrets', async () => {
  const client = createWorkspaceClient(process.env.VITE_TEST_WORKSPACE_API_KEY as string)

  const { data, error } = await client.searchSecrets({
    vault: workspaceTestConfig.vault,
    name: 'NAME',
    includeValue: true,
  })

  if (error) {
    const { code } = error
    console.log(code)
  } else if (data) {
    for (const item of data) {
      if ('secretValue' in item) {
        console.log(
          `Secret value: ${item.secretValue}`
        )
      } else {
        console.log(
          `Secret name: ${item.secretName}`
        )
      }
    }
  }
})
