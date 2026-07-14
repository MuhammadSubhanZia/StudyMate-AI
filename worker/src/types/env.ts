export interface Env {
  GEMINI_API_KEY: string;
  AI_GATEWAY_URL: string;
  CF_AIG_TOKEN: string;
  studymate_db: D1Database;

  SESSION_MEMORY: DurableObjectNamespace;
}