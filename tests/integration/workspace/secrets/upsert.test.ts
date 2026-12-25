import { test } from 'vitest'
import { createWorkspaceClient } from '../../../../src'
import { workspaceTestConfig } from '../workspaceTestConfig'

test('upserts secrets', async () => {
  const client = createWorkspaceClient(process.env.VITE_TEST_WORKSPACE_API_KEY as string)

  const { data, error } = await client
    .secrets({
      vault: workspaceTestConfig.vault,
    })
    .upsert([
      {
        name: 'NAME',
        value: 'value',
      },
    ])

  console.log(data)
  console.log(error)
})
