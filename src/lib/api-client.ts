const BASE_URL = (process.env.AI_BRAIN_API_URL ?? "https://vedaapex.onrender.com").replace(/\/$/, "");

/**
 * Retrieves the appropriate API key from environment variables based on the service and tier.
 * @param service The name of the AI service (e.g., 'REPLICATE', 'FAL').
 * @param tier The tier level (1-9).
 * @returns The API key or null if not found.
 */
export function getApiKey(service: string, tier: number = 1): string | undefined {
  const envKey = `${service.toUpperCase().replace('.', '_')}_API_KEY_TIER${tier}`;
  return process.env[envKey];
}

export async function vedaApiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  // Example usage for internal API calls if needed
  const API_KEY = process.env.AI_BRAIN_API_KEY;
  
  const headers = {
    "Content-Type": "application/json",
    ...(API_KEY ? { 
      "Authorization": `Bearer ${API_KEY}`,
      "x-api-key": API_KEY 
    } : {}),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  return { response, data };
}
