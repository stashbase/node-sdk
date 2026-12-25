import { assert, test } from 'vitest'
import { createWorkspaceClient } from '../../../../src'
import { workspaceTestConfig } from '../workspaceTestConfig'

test('gets vault', async () => {
  const client = createWorkspaceClient(process.env.VITE_TEST_WORKSPACE_API_KEY as string)
  const { data } = await client.vaults.get(workspaceTestConfig.vault)

  assert.notEqual(data, null)
  assert.exists(data?.name)
  assert.exists(data?.createdAt)
  assert.exists(data?.description)
})
