import { chunkText } from "./chunk";
import { createEmbedding } from "./embed";
import { Env } from "../types/env";

export async function ingestDocument(
  title: string,
  content: string,
  env: Env
) {

  const chunks =
    chunkText(content);

  for (
    let i = 0;
    i < chunks.length;
    i++
  ) {

    const embedding =
      await createEmbedding(
        chunks[i],
        env
      );

    await env.studymate_db
      .prepare(`
        INSERT INTO knowledge_sources (
          id,
          title,
          content,
          embedding,
          chunk_index
        )
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind(
        crypto.randomUUID(),
        title,
        chunks[i],
        JSON.stringify(
          embedding
        ),
        i
      )
      .run();
  }
}