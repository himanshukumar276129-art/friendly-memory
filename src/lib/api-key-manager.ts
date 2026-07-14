/**
 * API Key Manager for TypeScript frontend/node applications.
 * Centralizes access to environment-based API keys.
 */

export type ServiceTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface DualKey {
  accessKey: string | undefined;
  secretKey: string | undefined;
}

export class ApiKeyManager {
  /**
   * Retrieves a standard tiered API key.
   */
  static getTieredKey(service: string, tier: ServiceTier = 1): string | undefined {
    const envKey = `${service.toUpperCase().replace('.', '_')}_API_KEY_TIER${tier}`;
    return process.env[envKey];
  }

  /**
   * Retrieves specific dual-key pairs (like Kling or Logo.dev).
   */
  static getDualKey(service: 'KLING' | 'LOGODEV', tier: ServiceTier = 1): DualKey {
    const servicePrefix = service.toUpperCase();
    if (servicePrefix === 'KLING') {
      return {
        accessKey: process.env[`KLING_ACCESS_KEY_TIER${tier}`],
        secretKey: process.env[`KLING_SECRET_KEY_TIER${tier}`]
      };
    }
    if (servicePrefix === 'LOGODEV') {
      return {
        accessKey: process.env[`LOGODEV_PUBLISHER_KEY_TIER${tier}`],
        secretKey: process.env[`LOGODEV_SECRET_KEY_TIER${tier}`]
      };
    }
    return { accessKey: undefined, secretKey: undefined };
  }

  /**
   * Example: Utility to get a generic key without tier if required
   */
  static getGeneralKey(keyName: string): string | undefined {
    return process.env[keyName];
  }
}
