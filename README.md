# Tunnel-Defect-System

**Dual-Agent LLM System for Tunnel Defect Detection and Maintenance Recommendation**

A web-based tunnel inspection platform integrating an Inspector Agent (multimodal defect recognition) and a Maintainer Agent (standards-compliant repair recommendation), deployed with local LLM inference.

---

## Architecture

```
Frontend (Vue.js :8080)          Backend (FastAPI :5000)
┌──────────────────┐             ┌──────────────────────┐
│  Image Upload    │──REST API──▶│  Inspector Agent     │
│  Parameter Config│             │  (Qwen-VL fine-tuned)│
│  Result Display  │◀───────────│  Defect Recognition   │
└──────────────────┘             │         │            │
                                 │         ▼            │
                                 │  Maintainer Agent    │
                                 │  (LightRAG + vLLM)   │
                                 │  Repair Standards    │
                                 │         │            │
                                 │    PostgreSQL        │
                                 └──────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vue.js 3, Element Plus, Pinia, Axios |
| Backend | FastAPI, Uvicorn, SQLAlchemy, asyncpg |
| Vision Model | Qwen-VL (fine-tuned), Transformers |
| LLM Inference | vLLM (Qwen2.5-1.5B-Instruct) |
| RAG | LightRAG + BGE-M3 embeddings |
| Database | PostgreSQL (users, history, defect records) |
| Deployment | Docker, llama.cpp (offline fallback) |

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL
- vLLM server (optional, for LLM inference)

### Backend

```bash
cd backend
pip install -r requirements.txt
python main.py          # Starts on :5000
```

### Frontend

```bash
cd frontend
npm install
npm run serve           # Starts on :8080
```

### External Services

```bash
# LightRAG server
lightrag-server         # :9621

# vLLM model servers
vllm serve Qwen/Qwen2.5-1.5B-Instruct --port 8000
vllm serve BAAI/bge-m3 --port 8001
```

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── requirements.txt     # Python dependencies
│   ├── app/
│   │   ├── api/             # auth, defects, history routers
│   │   ├── models/          # SQLAlchemy models
│   │   ├── services/        # vision_service, rag_service, auth_service
│   │   └── utils/           # DB, config utilities
│   ├── config/              # Environment configs
│   ├── tests/               # API test suite
│   └── uploads/             # Image storage
│
├── frontend/
│   ├── package.json
│   ├── vue.config.js
│   ├── src/
│   │   ├── components/      # Vue components
│   │   ├── pages/           # Page views
│   │   ├── services/        # API client (axios)
│   │   ├── store/           # Pinia state
│   │   ├── router/          # Vue Router
│   │   └── i18n/            # en-US / zh-CN
│   └── public/
```

## License

MIT — see [LICENSE](./LICENSE)
