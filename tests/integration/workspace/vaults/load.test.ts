import { describe, test } from 'vitest'
import { createWorkspaceClient } from '../../../../src'
import { workspaceTestConfig } from '../workspaceTestConfig'

test('loads vault secrets into process.env', async () => {
  const client = createWorkspaceClient(process.env.VITE_TEST_WORKSPACE_API_KEY as string)

  const { error } = await client.vaults.load(workspaceTestConfig.vault, {
    printSecrets: 'masked',
    expandRefs: true,
  })

  console.log(error)
})
