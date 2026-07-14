import { GoogleGenAI } from "@google/genai";
import { Env } from "../types/env";

export async function createEmbedding(
  text: string,
  env: Env
): Promise<number[]> {

  const client = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
    httpOptions: {
      baseUrl: env.AI_GATEWAY_URL,
      headers: {
        "cf-aig-authorization":
          `Bearer ${env.CF_AIG_TOKEN}`,
      },
    },
  });

  const response =
    await client.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
    });

  return (
    response.embeddings?.[0]
      ?.values || []
  );
}