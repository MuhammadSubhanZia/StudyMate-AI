# StudyMate AI

StudyMate AI is an intelligent study assistant built using Cloudflare Workers and React that combines Retrieval-Augmented Generation (RAG), conversation memory, tool calling, and Human-in-the-Loop workflows to help university students learn more effectively.

## Features

* AI-powered educational assistant
* Retrieval-Augmented Generation (RAG)
* Persistent conversation memory using Durable Objects
* Calculator tool integration
* Human-in-the-Loop escalation workflow
* Document upload and ingestion
* Session management
* Cloud deployment using Cloudflare Workers and Pages

## Tech Stack

### Frontend

* React
* TypeScript
* Vite

### Backend

* Cloudflare Workers
* Cloudflare Durable Objects
* Cloudflare D1 Database
* Google Gemini API
* Cloudflare AI Gateway

### AI Components

* RAG Pipeline
* Conversation Memory
* Tool Calling
* HITL Workflow

## Supported Document Types

* TXT
* DOCX

Uploaded documents are automatically ingested into the retrieval pipeline and can be queried immediately after upload.

## Architecture

User → React Frontend → Cloudflare Worker API

Worker Components:

* Chat Route
* Upload Route
* Review Route
* Durable Object Memory
* D1 Database
* RAG Retrieval Pipeline
* Gemini Model Gateway

## API Endpoints

### Health Check

`GET /health`

Returns service status.

### Chat

`POST /chat`

Request:

```json
{
  "message": "What is machine learning?",
  "sessionId": "optional-session-id"
}
```

### Upload

`POST /upload`

Multipart form upload:

```text
file=<document>
```

### Human Review

`POST /review`

Used for requests requiring manual approval.

## Tool Calling

StudyMate currently includes:

* Calculator Tool

Example:

```text
2+2*10
```

## Human-in-the-Loop Workflow

Potentially sensitive domains are automatically escalated for review:

* Medical advice
* Legal advice
* Financial advice
* Investment decisions
* Recommendation requests

## Deployment

### Backend

Deployed on Cloudflare Workers.

### Frontend

Deployed on Cloudflare Pages.

## Local Development

### Backend

```bash
cd worker
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```text
frontend/
worker/

worker/src/
├── agents/
├── durable/
├── rag/
├── routes/
├── services/
├── types/
└── index.ts
```

## Future Improvements

* PDF parsing support
* Authentication system
* Per-user document collections
* Source citations
* Streaming responses
* Vector database integration

## Authors

Muhammad Subhan Zia

BS Data Science — FAST NUCES Lahore

## License

This project was developed for educational and portfolio purposes.
