---
title: Offline MCP-RAG Compliance Audit Engine
kind: Systems
order: 2
summary: Fully offline LLM serving on GGUF weights through llama-cpp-python and FastAPI WebSockets, with no wrapper frameworks. A Pydantic-validated MCP server separates retrieval from constrained execution.
---

## Serving

Fully offline LLM serving on GGUF weights through llama-cpp-python and FastAPI WebSockets, with no wrapper frameworks. Requests are serialized with asyncio.Lock and inference telemetry is recorded to prevent concurrent out-of-memory spikes on CPU-bound hardware.

## Retrieval and execution

A Pydantic-validated MCP server separates read-only retrieval from constrained JSON execution. Legal text is chunked recursively on Article and Section boundaries, embedded with bge-small-en-v1.5, and stored in per-tenant ChromaDB collections. Code: [github.com/LCfreak/audit-compliance](https://github.com/LCfreak/audit-compliance).
