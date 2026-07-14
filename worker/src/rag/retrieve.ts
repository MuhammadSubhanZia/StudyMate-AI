import { createEmbedding } from "./embed";
import { Env } from "../types/env";

function cosineSimilarity(
  a: number[],
  b: number[]
): number {

  let dot = 0;
  let normA = 0;
  let normB = 0;

  const length =
    Math.min(
      a.length,
      b.length
    );

  for (
    let i = 0;
    i < length;
    i++
  ) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denominator =
    Math.sqrt(normA) *
    Math.sqrt(normB);

  if (denominator === 0) {
    return 0;
  }

  return dot / denominator;
}

export async function retrieveRelevantChunks(
  query: string,
  env: Env,
  topK = 3
): Promise<string[]> {

  const queryEmbedding =
    await createEmbedding(
      query,
      env
    );

  const result =
    await env.studymate_db
    
      .prepare(`
        SELECT
          title,
          content,
          embedding
        FROM knowledge_sources
      `)
      .all();
    
    if (
  !result.results ||
  result.results.length === 0
) {
  return [];
}
  const scoredChunks =
    result.results.map(
      (row: any) => {

let embedding: number[];

try {
  embedding = JSON.parse(
    row.embedding
  ) as number[];
} catch {
  return {
    content: row.content,
    score: 0,
  };
}

        const score =
          cosineSimilarity(
            queryEmbedding,
            embedding
          );

        return {
          content:
            row.content,
          score,
        };
      }
    );

return scoredChunks
  .sort(
    (a, b) => b.score - a.score
  )
  .filter(
    chunk =>
      chunk.score > 0.30
  )
  .slice(
    0,
    topK
  )
  .map(
    chunk => chunk.content
  );
}