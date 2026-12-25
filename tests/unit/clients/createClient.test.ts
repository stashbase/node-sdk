import { assert, describe, test, vi } from 'vitest'
import { createClient } from '../../../src'

describe('createClient', () => {
  test('returns vault client for vault scope', () => {
    const client = createClient({ apiKey: 'test-key', scope: 'vault' })
    assert.equal(client.scope, 'vault')
  })

  test('returns workspace client for workspace scope', () => {
    const client = createClient({ apiKey: 'test-key', scope: 'workspace' })
    assert.equal(client.scope, 'workspace')
  })

  test('does not call fetch during client creation', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    createClient({ apiKey: 'test-key', scope: 'workspace' })
    createClient({ apiKey: 'test-key', scope: 'vault' })

    assert.equal(fetchMock.mock.calls.length, 0)
  })

  test('forwards hooks in options for selected scope', () => {
    const beforeRequest = vi.fn()

    const workspaceClient = createClient({
      apiKey: 'test-key',
      scope: 'workspace',
      hooks: { beforeRequest },
    })
    const vaultClient = createClient({
      apiKey: 'test-key',
      scope: 'vault',
      hooks: { beforeRequest },
    })

    assert.equal(workspaceClient.options.hooks?.beforeRequest, beforeRequest)
    assert.equal(vaultClient.options.hooks?.beforeRequest, beforeRequest)
  })
})
