# Architecture Overview

- `frontend`: React + Vite TypeScript client with reusable components, speed-test hook, and API abstraction.
- `backend`: FastAPI service exposing health, ping, download streaming, and upload throughput APIs.
- Environment-driven configuration supports local and cloud deployment without localhost lock-in.
