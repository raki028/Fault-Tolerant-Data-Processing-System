<<<<<<< HEAD
# Fault-Tolerant-Data-Processing-System
A fault-tolerant data ingestion and processing system handling unreliable client events with normalization, deduplication, and aggregation.
=======
# Fault-Tolerant Data Processing System

This repository contains a minimal Node.js event ingestion and aggregation service with a small frontend for manual submission and failure simulation.

The code is organized with a production-oriented structure: `src/config` for runtime settings, `src/controllers` for request handling, `src/routes` for endpoint wiring, `src/services` for normalization and ingestion logic, and `src/models` for persistence.

The API now returns a clear `duplicate_ignored` status when an event is safely deduplicated, and invalid numeric payloads are rejected instead of coerced.

## Assumptions
- Clients may send events with inconsistent field names and formats, but events are still comparable by normalized payload.
- The service treats `client_id`, `metric`, `amount`, and `timestamp` as required for processing and rejects events missing these essentials.
- A fingerprint built from normalized data and stable raw payload is used for deduplication.
- The in-memory store is a stand-in for a database; transaction-like rollback behavior is simulated for mid-request failures.

## How double counting is prevented
- Every incoming event is normalized and a deterministic fingerprint is computed from the normalized canonical fields and stable raw payload.
- A deduplication index enforces that the same fingerprint is only processed once.
- If an event is resent with identical content, the system recognizes the duplicate and returns the previously processed record instead of incrementing aggregates again.

## What happens if the database fails mid-request?
- The store implementation takes a snapshot before mutating state.
- If a simulated or real write failure occurs, the system rolls back to the prior state so no partial writes remain.
- In a real production system this would be implemented with a transactional write or idempotent upsert against a persistent database.

## What would break first at scale?
- The in-memory store and scan-based aggregation would not scale beyond a single process.
- The duplicate fingerprint strategy is also coarse and can misclassify very similar repeated events without a more robust event identity layer.
- The current design would need a persistent queue, database unique constraint, and sharded aggregation store for high throughput.

## Run
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and adjust settings if desired.
   - `NODE_ENV`: Set to `production` for production deployment.
   - `PORT`: Server port (default 3000).
   - `HOST`: Bind address (default 0.0.0.0).
   - `BODY_LIMIT`: Max request body size (default 1mb).
   - `TIMEOUT_MS`: Request timeout in milliseconds (default 30000).
   - `LOG_LEVEL`: Logging verbosity (error, warn, info, debug).
   - `LOG_FORMAT`: Log output format (json or text).
   - `STORAGE_TYPE`: Storage backend (currently only 'memory').
   - `METRICS_ENABLED`: Enable metrics collection (future feature).
3. Start server: `npm start` (production) or `npm run dev` (development with nodemon).
4. Open `http://localhost:3000`

## Production Features
- **Configuration**: Environment-driven settings via `.env` file.
- **Logging**: Structured JSON logging with configurable levels.
- **Error Handling**: Centralized error middleware with development stack traces.
- **Request Logging**: Automatic request/response logging with timing.
- **Health Checks**: `/api/health` endpoint with uptime and environment info.
- **Graceful Shutdown**: Handles SIGTERM/SIGINT for clean process termination.
- **Timeout Management**: Configurable request timeouts.
- **Security**: Input validation, no silent data coercion.
