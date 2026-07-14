import { useState } from "react";
import "./App.css";

type Message = {
  role: "user" | "assistant";
  message: string;
};

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem("sessionId")
  );

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      message: input,
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentInput = input;
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://studymate-worker.studymate-subhanworkersdev.workers.dev/chat",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            message: currentInput,
            sessionId,
          }),
        }
      );

      const data = await response.json();

      if (
        data.sessionId &&
        !sessionId
      ) {
        setSessionId(data.sessionId);

        localStorage.setItem(
          "sessionId",
          data.sessionId
        );
      }

      const assistantMessage: Message = {
        role: "assistant",
        message: data.reply,
      };

      setMessages((prev) => [
        ...prev,
        assistantMessage,
      ]);
    } catch (error) {
  console.error(error);

  setMessages((prev) => [
    ...prev,
    {
      role: "assistant",
      message:
        "Unable to connect to StudyMate AI.",
    },
  ]);
}

    setLoading(false);
  }

async function uploadFile(
  event: React.ChangeEvent<HTMLInputElement>
) {
  const file = event.target.files?.[0];

  if (!file) return;

const allowedTypes = [
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

  if (!allowedTypes.includes(file.type)) {
    alert(
      "Only TXT, PDF, DOC and DOCX files are allowed."
    );
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  setUploading(true);

  try {
    const response = await fetch(
      "https://studymate-worker.studymate-subhanworkersdev.workers.dev/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        message:
          `Document uploaded successfully:\n${data.fileName}`,
      },
    ]);
  } catch (error) {
    console.error(error);

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        message:
          "Failed to upload document.",
      },
    ]);
  }

  setUploading(false);
}

  function clearChat() {
    setMessages([]);
    localStorage.removeItem(
      "sessionId"
    );
    setSessionId(null);
  }

  return (
    <div className="app">
      <header className="header">
        <h1>StudyMate AI</h1>

        <p>
          RAG + Memory + HITL +
          Tool Calling
        </p>

        <button
          className="clear-btn"
          onClick={clearChat}
        >
          New Session
        </button>
      <label className="upload-btn">
  {uploading
    ? "Uploading..."
    : "Upload Document"}

  <input
    type="file"
    accept=".txt,.doc,.docx"
    hidden
    onChange={uploadFile}
  />
</label>

      </header>

      <div className="chat-container">
        {messages.length === 0 && (
          <div className="welcome">
            <h2>
              Welcome to StudyMate AI
            </h2>

            <p>
              Ask questions about your
              studies, upload material,
              solve calculations, or get
              personalized assistance.
            </p>
          </div>
        )}

        {messages.map(
          (
            message,
            index
          ) => (
            <div
              key={index}
              className={`message ${message.role}`}
            >
              <strong>
                {message.role ===
                "user"
                  ? "You"
                  : "StudyMate"}
              </strong>

              <p>
                {message.message}
              </p>
            </div>
          )
        )}

        {loading && (
          <div className="message assistant">
            <strong>
              StudyMate
            </strong>

            <p>
              Thinking...
            </p>
          </div>
        )}
      </div>

      <div className="input-area">
        <input
          type="text"
          placeholder="Ask anything..."
          value={input}
          onChange={(e) =>
            setInput(
              e.target.value
            )
          }
          onKeyDown={(e) => {
            if (
              e.key === "Enter"
            ) {
              sendMessage();
            }
          }}
        />

        <button
          onClick={
            sendMessage
          }
          disabled={
            loading
          }
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;