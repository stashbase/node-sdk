import { afterEach, assert, test, vi } from 'vitest'
import { createVaultClient, createWorkspaceClient } from '../../../src'

const name = 'LOAD_SECRETS_TEST'

// Like the API, returns values only when the request asks for them.
const stubApi = () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((input: string | URL) => {
      const { searchParams } = new URL(String(input))
      const withValue = searchParams.get('include_value') === 'true'

      return new Response(JSON.stringify([withValue ? { name, value: 'secret' } : { name }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env[name]
})

test.each([
  ['vault.load', () => createVaultClient('test-key').vault.load()],
  ['vaults.load', () => createWorkspaceClient('test-key').vaults.load('my-vault')],
])('%s puts secret values in process.env', async (_, load) => {
  stubApi()

  const { error } = await load()

  assert.equal(error, null)
  assert.equal(process.env[name], 'secret')
})
