import "server-only";

import type { ChatbotConfig } from "../types";

// In-memory cache of the knowledge pack, rebuilt at most once per TTL per
// server instance. A failed rebuild keeps serving the previous pack.
// A change in config.knowledgeCacheKey() also forces a rebuild.
let cached: { text: string; at: number; key: string } | null = null;
let inflight: Promise<string> | null = null;

export async function getKnowledge(config: ChatbotConfig): Promise<string> {
  const key = config.knowledgeCacheKey?.() ?? "";
  if (cached && cached.key === key && Date.now() - cached.at < config.limits.knowledgeTtlMs) {
    return cached.text;
  }
  if (inflight) return inflight;

  inflight = config
    .buildKnowledge()
    .then((text) => {
      cached = { text, at: Date.now(), key };
      return text;
    })
    .catch((err) => {
      console.error("chatbot: knowledge build failed", err);
      if (cached) return cached.text;
      throw err;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
