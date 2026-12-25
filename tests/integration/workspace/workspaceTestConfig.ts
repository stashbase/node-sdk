const env = process.env

const requireEnv = (name: string): string => {
  const value = env[name]

  return value ?? ''
}

export const workspaceTestConfig = {
  vault: requireEnv('VITE_TEST_WORKSPACE_VAULT'),
  missingVault: requireEnv('VITE_TEST_WORKSPACE_MISSING_VAULT'),
  webhookId: requireEnv('VITE_TEST_WORKSPACE_WEBHOOK_ID'),
  webhookLogId: requireEnv('VITE_TEST_WORKSPACE_WEBHOOK_LOG_ID'),
}
