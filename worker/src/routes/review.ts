import { Env } from "../types/env";

export async function reviewRoute(
  request: Request,
  env: Env
): Promise<Response> {

  const body = (await request.json()) as Record<string, unknown>;

  const reviewId =
    typeof body.reviewId === "string"
      ? body.reviewId
      : undefined;

  const action =
    typeof body.action === "string"
      ? body.action
      : undefined;

  const feedback =
    typeof body.feedback === "string"
      ? body.feedback
      : "";

  if (
    !reviewId ||
    !action
  ) {
    return Response.json(
      {
        error:
          "reviewId and action are required"
      },
      {
        status: 400
      }
    );
  }

  if (
    ![
      "approved",
      "rejected",
      "modified"
    ].includes(action)
  ) {
    return Response.json(
      {
        error:
          "Invalid action"
      },
      {
        status: 400
      }
    );
  }

  await env.studymate_db
    .prepare(`
      UPDATE human_reviews
      SET
        status = ?,
        reviewer_feedback = ?
      WHERE id = ?
    `)
    .bind(
      action,
      feedback,
      reviewId
    )
    .run();

  return Response.json({
    success: true,
    reviewId,
    action
  });
}