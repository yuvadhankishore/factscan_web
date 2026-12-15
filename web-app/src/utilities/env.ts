export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'FactScan AI',
  phpBackendUrl:
    import.meta.env.VITE_PHP_BACKEND_URL || 'http://localhost/factscanai_backend',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/factscanai_backend',
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 60000),
} as const
