import { Env } from "../types/env";
import { runStudyMateAgent }
from "../agents/StudyMateAgent";

export async function chatRoute(
  request: Request,
  env: Env
): Promise<Response> {

const body = (await request.json()) as {
  message?: unknown;
  sessionId?: unknown;
};

const message =
  typeof body.message === "string"
    ? body.message
    : undefined;

  if (!message) {
    return Response.json(
      {
        error: "Missing or invalid 'message' in request body",
      },
      {
        status: 400,
      }
    );
  }

  // Create session
const sessionId =
  typeof body.sessionId === "string"
    ? body.sessionId
    : crypto.randomUUID();;

  // Get Durable Object instance for this session
  const durableObjectId =
    env.SESSION_MEMORY.idFromName(sessionId);

  const memory =
    env.SESSION_MEMORY.get(durableObjectId);

  // Store session in D1
await env.studymate_db
  .prepare(`
    INSERT OR IGNORE INTO sessions (
      id,
      user_id
    )
    VALUES (?, ?)
  `)
  .bind(
    sessionId,
    null
  )
  .run();


  // Store user message in Durable Object memory
  await memory.fetch(
    "http://memory/memory/add",
    {
      method: "POST",
      body: JSON.stringify({
        role: "user",
        message,
      }),
    }
  );

  // Store user message in D1
  await env.studymate_db
    .prepare(`
      INSERT INTO conversations (
        id,
        session_id,
        role,
        message
      )
      VALUES (?, ?, ?, ?)
    `)
    .bind(
      crypto.randomUUID(),
      sessionId,
      "user",
      message
    )
    .run();


const memoryResponse =
  await memory.fetch(
    "http://memory/memory/get"
  );

// memoryResponse.json() returns unknown; assert to expected type for downstream usage
const conversationHistory =
  (await memoryResponse.json()) as any[];


  // Generate AI response
let reply: string;

try {

reply =
  await runStudyMateAgent(
    message,
    conversationHistory,
    env
  );

} catch (error) {

  console.error(
    "Agent Error:",
    error
  );

  reply =
    "StudyMate AI encountered an internal error while processing your request.";
}

  // Store assistant message in Durable Object memory
  await memory.fetch(
    "http://memory/memory/add",
    {
      method: "POST",
      body: JSON.stringify({
        role: "assistant",
        message: reply,
      }),
    }
  );

  // Store assistant message in D1
  await env.studymate_db
    .prepare(`
      INSERT INTO conversations (
        id,
        session_id,
        role,
        message
      )
      VALUES (?, ?, ?, ?)
    `)
    .bind(
      crypto.randomUUID(),
      sessionId,
      "assistant",
      reply
    )
    .run();

  return Response.json({
    sessionId,
    reply,
  });
}