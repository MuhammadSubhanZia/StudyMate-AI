import { Env } from "./types/env";
import { SessionMemory } from "./durable/SessionMemory";
import { chatRoute } from "./routes/chat";
import { uploadRoute } from "./routes/upload";
import { reviewRoute } from "./routes/review";

export { SessionMemory };

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods":
    "GET, POST, OPTIONS",
 "Access-Control-Allow-Headers":
  "Content-Type, Authorization",
};

export default {
  async fetch(
    request: Request,
    env: Env
  ): Promise<Response> {

    const url =
      new URL(request.url);

    // CORS preflight support
    if (
      request.method ===
      "OPTIONS"
    ) {
      return new Response(
        null,
        {
          headers:
            corsHeaders,
        }
      );
    }

    let response: Response;

    if (
      url.pathname === "/health"
    ) {
      response =
        Response.json({
          status: "ok",
        });
    }

    else if (
      url.pathname === "/chat" &&
      request.method === "POST"
    ) {
      response =
        await chatRoute(
          request,
          env
        );
    }

    else if (
      url.pathname === "/review" &&
      request.method === "POST"
    ) {
      response =
        await reviewRoute(
          request,
          env
        );
    }

    else if (
  url.pathname === "/upload" &&
  request.method === "POST"
) {
  response =
    await uploadRoute(
      request,
      env
    );
}

    else {
      response =
        new Response(
          "Not Found",
          {
            status: 404,
          }
        );
    }

    Object.entries(
      corsHeaders
    ).forEach(
      ([key, value]) =>
        response.headers.set(
          key,
          value
        )
    );

    return response;
  },
};