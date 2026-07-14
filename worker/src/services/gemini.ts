import { GoogleGenAI } from "@google/genai";
import { Env } from "../types/env";

export async function askGemini(
  prompt: string,
  env: Env
): Promise<string> {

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

  const MAX_RETRIES = 3;

  for (
    let attempt = 1;
    attempt <= MAX_RETRIES;
    attempt++
  ) {

    try {

      const response =
        await client.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
        });

      return (
        response.text ||
        "StudyMate AI generated an empty response."
      );

    } catch (error: any) {

      console.error(
        `Gemini attempt ${attempt} failed:`,
        error
      );

      const status =
        error?.status ||
        error?.code;

      const isRetryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504;

      // Stop immediately for non-retryable errors
      if (
        !isRetryable ||
        attempt === MAX_RETRIES
      ) {

        return `
StudyMate AI is temporarily unable to generate a response.

Reason:
${error?.message || "Unknown error"}

Please try again in a few moments.
`;
      }

      // Exponential backoff:
      // 2 sec -> 4 sec -> 8 sec
      const delay =
        Math.pow(
          2,
          attempt
        ) * 1000;

  await new Promise(resolve => {
  setTimeout(resolve, delay);
});
    }
  }

  return `
StudyMate AI encountered an unexpected error.
Please try again later.
`;
}