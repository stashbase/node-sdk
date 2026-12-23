const env = process.env

const requireEnv = (name: string): string => {
  const value = env[name]

  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Missing required vault integration env var: ${name}`)
  }

  return value
}

export const vaultTestConfig = {
  invalidApiKey: requireEnv('VITE_TEST_VAULT_INVALID_API_KEY'),
  webhookId: requireEnv('VITE_TEST_VAULT_WEBHOOK_ID'),
  webhookLogId: requireEnv('VITE_TEST_VAULT_WEBHOOK_LOG_ID'),
  webhookUrl: requireEnv('VITE_TEST_VAULT_WEBHOOK_URL'),
  webhookDescription: requireEnv('VITE_TEST_VAULT_WEBHOOK_DESCRIPTION'),
}
