interface EnvironmentConfig {
  api: {
    baseUrl: string;
    timeout: number;
    retries: number;
  };
  app: {
    environment: 'development' | 'staging' | 'production';
    debug: boolean;
  };
}

interface ViteEnv {
  MODE?: string;
  VITE_API_BASE_URL?: string;
}

const getEnvironmentConfig = (): EnvironmentConfig => {
  // Use Vite environment variables with proper typing
  const env = (import.meta as { env?: ViteEnv }).env || {};
  const mode = env.MODE || 'development';
  const apiUrl = env.VITE_API_BASE_URL;

  const configs: Record<string, EnvironmentConfig> = {
    development: {
      api: {
        baseUrl: apiUrl || 'http://localhost:8001',
        timeout: 10000,
        retries: 3,
      },
      app: {
        environment: 'development',
        debug: true,
      },
    },
    staging: {
      api: {
        baseUrl: apiUrl || 'https://api-staging.claimsapp.com',
        timeout: 15000,
        retries: 2,
      },
      app: {
        environment: 'staging',
        debug: false,
      },
    },
    production: {
      api: {
        baseUrl: apiUrl || 'https://api.claimsapp.com',
        timeout: 30000,
        retries: 1,
      },
      app: {
        environment: 'production',
        debug: false,
      },
    },
  };

  return configs[mode] || configs.development;
};

export const config = getEnvironmentConfig();
export default config;
