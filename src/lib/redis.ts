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
let _isFallback = false;

// In-memory store fallback when Upstash is not configured
const memoryStore = new Map<string, string>();

type FallbackRedis = {
  get: <T = unknown>(key: string) => Promise<T | null>;
  set: (key: string, value: string, opts?: { ex?: number }) => Promise<string>;
};

const fallbackClient: FallbackRedis = {
  async get<T = unknown>(key: string): Promise<T | null> {
    const val = memoryStore.get(key);
    if (!val) return null;
    try {
      return JSON.parse(val) as T;
    } catch {
      return val as unknown as T;
    }
  },
  async set(key: string, value: string): Promise<string> {
    memoryStore.set(key, typeof value === "string" ? value : JSON.stringify(value));
    return "OK";
  },
};

export function getRedis(): Redis | FallbackRedis {
  if (_redis) return _redis;

  const url = process.env["UPSTASH_REDIS_REST_URL"];
  const token = process.env["UPSTASH_REDIS_REST_TOKEN"];

  if (!url || !token) {
    if (!_isFallback) {
      console.warn(
        "[Redis] UPSTASH_REDIS_REST_URL / TOKEN not found. Running in in-memory fallback mode."
      );
      _isFallback = true;
    }
    return fallbackClient;
  }

  _redis = new Redis({ url, token });
  return _redis;
}

export function isRedisConfigured(): boolean {
  return !!(process.env["UPSTASH_REDIS_REST_URL"] && process.env["UPSTASH_REDIS_REST_TOKEN"]);
}

export const KEYS = {
  config: "lovin:config",
  passHash: "lovin:pass-hash",
} as const;

