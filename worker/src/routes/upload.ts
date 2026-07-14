import { Env } from "../types/env";
import { ingestDocument } from "../rag/ingest";
import mammoth from "mammoth";


export async function uploadRoute(
  request: Request,
  env: Env
): Promise<Response> {

  try {

    const formData =
      await request.formData();

    const file =
      formData.get("file");

    if (
      !file ||
      !(file instanceof File)
    ) {
      return Response.json(
        {
          error:
            "No file uploaded."
        },
        {
          status: 400
        }
      );
    }

    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase();

    let content = "";

    // TXT
    if (
      extension === "txt"
    ) {
      content =
        await file.text();
    }

    // DOCX
    else if (
      extension === "docx"
    ) {

      const arrayBuffer =
        await file.arrayBuffer();

      const result =
        await mammoth.extractRawText({
          arrayBuffer
        });

      content =
        result.value;
    }

    else {
      return Response.json(
        {
          error:
            "Only TXT and DOCX files are supported."
        },
        {
          status: 400
        }
      );
    }

    if (
      !content.trim()
    ) {
      return Response.json(
        {
          error:
            "Could not extract text from document."
        },
        {
          status: 400
        }
      );
    }

    await ingestDocument(
      file.name,
      content,
      env
    );

    return Response.json({
      success: true,
      fileName: file.name,
      characters:
        content.length,
      message:
        "Document uploaded and indexed successfully."
    });

  } catch (error) {

    console.error(
      "Upload Error:",
      error
    );

    return Response.json(
      {
        error:
          "Failed to process uploaded document."
      },
      {
        status: 500
      }
    );
  }
}