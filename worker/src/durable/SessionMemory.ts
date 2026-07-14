export class SessionMemory {
  state: DurableObjectState;

  constructor(state: DurableObjectState) {
    this.state = state;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Get memory for this session
    if (url.pathname === "/memory/get") {
      const memory =
        (await this.state.storage.get<any[]>("messages")) || [];

      return Response.json(memory);
    }

    // Add new message to memory
    if (url.pathname === "/memory/add") {
      const body = await request.json();

      const memory =
        (await this.state.storage.get<any[]>("messages")) || [];

      memory.push(body);

      await this.state.storage.put(
        "messages",
        memory
      );

      return Response.json({
        success: true,
        count: memory.length,
      });
    }

    // Clear memory
    if (url.pathname === "/memory/clear") {
      await this.state.storage.delete("messages");

      return Response.json({
        success: true,
      });
    }

    return new Response(
      "Not Found",
      {
        status: 404,
      }
    );
  }
}