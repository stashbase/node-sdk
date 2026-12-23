import { assert, test } from 'vitest'
import { createVaultClient, createWorkspaceClient } from '../../../src'

test('Workspace client exposes workspace scope', () => {
  const client = createWorkspaceClient('test-api-key')
  assert.equal(client.scope, 'workspace')
})

test('Vault client exposes vault scope', () => {
  const client = createVaultClient('test-api-key')
  assert.equal(client.scope, 'vault')
})
