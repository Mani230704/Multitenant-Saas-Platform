import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

export function getAiProvider() {
  return (process.env.AI_PROVIDER || "openai").toLowerCase();
}

export function getOpenAIClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export function getClaudeClient() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}
