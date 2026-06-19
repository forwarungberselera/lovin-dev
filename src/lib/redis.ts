/**
 * Upstash Redis client — server-side only.
 *
 * Required environment variables:
 *   UPSTASH_REDIS_REST_URL   — from Upstash dashboard
 *   UPSTASH_REDIS_REST_TOKEN — from Upstash dashboard
 *
 * Free tier: https://console.upstash.com (10k req/day)
 */

import { Redis } from "@upstash/redis";

let _redis: Redis | null = null;

export function getRedis(): Redis {
  if (_redis) return _redis;

  const url = process.env["UPSTASH_REDIS_REST_URL"];
  const token = process.env["UPSTASH_REDIS_REST_TOKEN"];

  if (!url || !token) {
    throw new Error(
      "Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN environment variables. " +
      "Create a free Redis at https://console.upstash.com and add the env vars."
    );
  }

  _redis = new Redis({ url, token });
  return _redis;
}

export const KEYS = {
  config: "lovin:config",
  passHash: "lovin:pass-hash",
} as const;
