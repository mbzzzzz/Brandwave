import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!_client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not set in .env.local");
    }
    _client = new Anthropic();
  }
  return _client;
}

// Swap this env var to upgrade — e.g. claude-haiku-4-5-20251001 (newer, more capable, ~4x cost).
export const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-3-haiku-20240307";
