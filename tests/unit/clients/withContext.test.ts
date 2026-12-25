import { assert, describe, test } from 'vitest'
import { createWorkspaceClient } from '../../../src'

describe('WorkspaceClient.withContext', () => {
  test('creates a vault context', () => {
    const client = createWorkspaceClient('test-key')
    const context = client.withContext({ vault: 'my-vault' })

    assert.equal(context.scope, 'workspace')
    assert.equal(context.vault, 'my-vault')
    assert.equal(context.secrets.vault, 'my-vault')
    assert.equal(context.webhooks.vault, 'my-vault')
  })
})
