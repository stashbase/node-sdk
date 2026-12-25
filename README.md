# Stashbase Node SDK

The official Node.js SDK for integrating [Stashbase](https://stashbase.dev) into your application.

**Features:**

- Manage vaults, secrets and webhooks from Node.js
- Inject secrets into your process environment
- Simple, promise-based API
- Zero non-development dependencies (security-focused runtime footprint)
- And more...

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Upgrading from 0.7](#upgrading-from-07)
- [License](#license)

## Installation

Install with npm or npm compatible package manager (bun, pnpm, etc.).
We recommend using bun for the best experience.

Supported runtime: Node.js `18+`.

```bash
npm install @stashbase/node-sdk
```

## Usage

For full documentation, please visit [Stashbase Node SDK](https://docs.stashbase.dev/libraries/node/overview).

Here are some common usage examples for the Stashbase Node SDK:

Secret values are validated by UTF-8 byte length. Maximum secret value size: `16 KB`.

### Auto client

Use `createClient` to create a client with explicit scope selection.

```js
import { createClient } from '@stashbase/node-sdk'

const client = createClient({
  apiKey: process.env.STASHBASE_API_KEY,
  scope: 'workspace', // or "vault"
  timeoutMs: 5000, // optional, hard capped at 10000
  retries: 3, // optional, at most 3 total attempts (hard capped at 10)
  hooks: {
    beforeRequest: ({ method, url }) => console.log('[request]', method, url),
    afterResponse: ({ response }) => console.log('[response]', response.status),
    onError: ({ error }) => console.error('[error]', error),
  }, // optional
})
console.log(client.scope) // "workspace" or "vault"
```

### Workspace client

Use workspace client to manage resources in a workspace, you can use Service Account or Personal API key.

```js
import { createWorkspaceClient } from '@stashbase/node-sdk'

const client = createWorkspaceClient(process.env.STASHBASE_API_KEY)
console.log(client.scope) // "workspace"
```

```js
const client = createWorkspaceClient(process.env.STASHBASE_API_KEY, {
  timeoutMs: 5000, // optional, hard capped at 10000
  retries: 3, // optional, at most 3 total attempts (hard capped at 10)
  hooks: {
    beforeRequest: ({ method, url }) => console.log('[request]', method, url),
  }, // optional
})
```

#### List vaults

```js
const { data, error } = await client.vaults.list()
```

#### Create vault

```js
const { data, error } = await client.vaults.create({
  name: 'api-dev',
})
```

#### List secrets in a vault

```js
const { data, error } = await client.secrets({ vault: 'api-dev' }).list()
```

#### Bind a vault

Use `withContext` when you make several calls for the same vault.

```js
const ctx = client.withContext({ vault: 'api-dev' })

const { data, error } = await ctx.secrets.list()
```

#### Get secret metadata

```js
const { data, error } = await ctx.secrets.getMetadata('HOST')
```

#### List secrets metadata

```js
const { data, error } = await ctx.secrets.listMetadata()
```

#### Load a vault

This method loads the secrets of a vault and injects them into the process.

```js
const { error } = await client.vaults.load('api-dev')
```

### Vault client

Use the vault client to work with a single vault, using its vault API key.

```js
import { createVaultClient } from '@stashbase/node-sdk'

const client = createVaultClient(process.env.STASHBASE_VAULT_API_KEY)
console.log(client.scope) // "vault"
```

```js
const client = createVaultClient(process.env.STASHBASE_VAULT_API_KEY, {
  timeoutMs: 5000, // optional, hard capped at 10000
  retries: 3, // optional, at most 3 total attempts (hard capped at 10)
  hooks: {
    beforeRequest: ({ method, url }) => console.log('[request]', method, url),
  }, // optional
})
```

### Timeouts and retries

- Default request timeout is `5000` ms.
- Maximum request timeout is `10000` ms.
- Default maximum attempt count is `3`.
- Maximum attempt count is `10`.
- `timeoutMs` is applied per request attempt, not as a total wall-clock budget across all retries.
- Retries are automatic for idempotent requests (`GET`, `PUT`, and `DELETE`) and include rate-limited (`429`) responses. Mutating `POST` and `PATCH` requests are not retried automatically to avoid duplicate side effects.

The transport defaults are also exported from the package root:

```ts
import {
  DEFAULT_API_TIMEOUT_MS,
  MAX_API_TIMEOUT_MS,
  DEFAULT_API_RETRIES,
  MAX_API_RETRIES,
} from '@stashbase/node-sdk'
```

### Transport hooks

Hooks can be configured at creation time and updated later at runtime through `client.options.hooks`.

```ts
const client = createWorkspaceClient(process.env.STASHBASE_API_KEY)

client.options.hooks = {
  beforeRequest: ({ method, url }) => console.log('[request]', method, url),
  afterResponse: ({ response }) => console.log('[response]', response.status),
  onError: ({ error }) => console.error('[error]', error),
}
```

Hook behavior contract:
- `beforeRequest`: runs before each request attempt.
- `afterResponse`: runs after receiving a response (including non-2xx).
- `onError`: runs when request processing throws.
- If `beforeRequest` or `afterResponse` throws, request fails with `HookExecutionError` in `response.error`.
- If `onError` throws, that error is ignored and the original request error is preserved.

### Per-request options

Use `withRequestOptions` to apply a timeout or cancellation signal to one operation without changing the client defaults.

```ts
const controller = new AbortController()

const response = await client
  .withRequestOptions({ signal: controller.signal, timeoutMs: 2000 })
  .vaults.list()
```

Cancelled and timed-out requests return the stable SDK error codes `request.aborted` and `request.timed_out`, respectively.

### Error handling

Every SDK method returns an `ApiResponse` shape:

```ts
const response = await client.vaults.get('vault-name')

if (!response.ok) {
  console.error(response.error.code, response.error.message, response.status)
  return
}

console.log(response.data)
```

You can also branch on stable error codes:

```ts
const response = await client.vaults.get('vault-name')

if (!response.ok) {
  switch (response.error.code) {
    case 'resource.vault_not_found':
      console.log('Vault does not exist')
      break
    case 'auth.unauthorized':
      console.log('API key is invalid or missing permissions')
      break
    default:
      console.log(response.error.message)
  }
}
```

#### Get vault details

```js
const { data, error } = await client.vault.get()
```

#### Load the vault

This method loads the secrets of the vault and injects them into the process.

```js
const { error } = await client.vault.load()
```

#### List secrets

```js
const { data, error } = await client.secrets.list()
```

#### Get secret metadata

```js
const { data, error } = await client.secrets.getMetadata('HOST')
```

#### List secrets metadata

```js
const { data, error } = await client.secrets.listMetadata()
```

### Type imports

All public SDK types are exported from the package root.

```ts
import type { Secret, ListSecretsResponse, GenericApiErrorCode, SecretErrors } from '@stashbase/node-sdk'
```

## Upgrading from 0.7

Version 0.8 replaces projects and environments with vaults. A vault is one flat list of secrets. The old names are gone, so update your code when you upgrade:

| 0.7 | 0.8 |
| --- | --- |
| `client.projects` | `client.vaults` |
| `client.environments({ project }).load('dev')` | `client.vaults.load('vault-name')` |
| `client.secrets({ project, environment })` | `client.secrets({ vault })` |
| `client.webhooks({ project, environment })` | `client.webhooks({ vault })` |
| `client.searchSecrets({ project, ... })` | `client.searchSecrets({ vault, ... })` |
| `client.withContext({ project, environment })` | `client.withContext({ vault })` |
| `createEnvironmentClient(key)` | `createVaultClient(key)` |
| `client.environment.load()` | `client.vault.load()` |
| `createClient({ scope: 'environment' })` | `createClient({ scope: 'vault' })` |

Also changed:

- Error codes say vault, for example `resource.project_not_found` is now `resource.vault_not_found`.
- IDs of vaults start with `vault_`. IDs that start with `proj_` are still accepted.
- `whoami()` returns the type `vault_api_key` instead of `environment_account`, with a `vault` instead of a `project`.
- `searchSecrets()` no longer returns `environments`.
- Events returned by `verifyWebhook()` have `data.vault` instead of `data.project` and `data.environment`. The body Stashbase sends has changed the same way.

API keys you already have keep working.

## Contributing

Bug fixes, documentation improvements, and library improvements are always welcome.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.


## License

Stashbase Node SDK is licensed under the [MIT License](https://opensource.org/licenses/MIT).
You can find the license in the [LICENSE.txt](LICENSE.txt) file.
