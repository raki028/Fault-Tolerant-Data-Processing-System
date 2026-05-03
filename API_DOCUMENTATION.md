# Fault-Tolerant Data Processor API Documentation

## Overview

The Fault-Tolerant Data Processor is a Node.js/Express application designed to process events with built-in fault tolerance, normalization, and aggregation capabilities. The API provides endpoints for event submission, retrieval, and analytics.

**Base URL:** `http://localhost:3000/api`

---

## Table of Contents

1. [Health & Configuration](#health--configuration)
2. [Event Management](#event-management)
3. [Data Retrieval](#data-retrieval)
4. [Testing Guide](#testing-guide)
5. [Response Formats](#response-formats)

---

## Health & Configuration

### 1. Health Check

**Endpoint:** `GET /api/health`

**Description:** Check the health status of the server and get system information.

**Request:**
```bash
curl http://localhost:3000/api/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-05-03T10:30:45.123Z",
  "uptime": 1234.567,
  "environment": "development",
  "version": "1.0.0"
}
```

**Status Code:** `200 OK`

---

### 2. Get Configuration

**Endpoint:** `GET /api/config`

**Description:** Retrieve API configuration and required fields for event submission.

**Request:**
```bash
curl http://localhost:3000/api/config
```

**Response:**
```json
{
  "normalization_version": "v1",
  "required_fields": [
    "client_id",
    "metric",
    "amount",
    "timestamp"
  ]
}
```

**Status Code:** `200 OK`

---

## Event Management

### 3. Submit Event

**Endpoint:** `POST /api/events`

**Description:** Submit a raw event for processing. The event will be normalized, validated, and stored.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "source": "client_A",
  "payload": {
    "metric": "energy_consumption",
    "amount": "1200",
    "timestamp": "2024/01/01"
  }
}
```

**Request Parameters (Optional):**
- `simulateFailure` (query or body): `true` or `false` - Simulate processing failure for testing

**Examples:**

*Success Case:*
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "source": "client_A",
    "payload": {
      "metric": "energy_consumption",
      "amount": "1200",
      "timestamp": "2024/01/01"
    }
  }'
```

*With Failure Simulation (Query Parameter):*
```bash
curl -X POST "http://localhost:3000/api/events?simulateFailure=true" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "client_B",
    "payload": {
      "metric": "carbon_emissions",
      "amount": "500",
      "timestamp": "2024/01/15"
    }
  }'
```

*With Failure Simulation (Body):*
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "source": "client_C",
    "payload": {
      "metric": "waste_reduction",
      "amount": "750",
      "timestamp": "2024/02/01"
    },
    "simulateFailure": true
  }'
```

**Successful Response (200):**
```json
{
  "code": 200,
  "message": "Event processed successfully",
  "data": {
    "id": "evt_1234567890",
    "fingerprint": "fp_abc123def456",
    "timestamp": "2026-05-03T10:30:45.123Z",
    "client_id": "client_A",
    "normalized": {
      "metric": "energy_consumption",
      "amount": 1200,
      "timestamp": "2024/01/01"
    }
  }
}
```

**Failure Simulation Response (202):**
```json
{
  "code": 202,
  "message": "Processing simulated failure",
  "data": {
    "id": "evt_0987654321",
    "error": "Simulated processing failure for testing"
  }
}
```

**Status Codes:**
- `200 OK` - Event processed successfully
- `202 Accepted` - Failure simulation triggered
- `400 Bad Request` - Invalid request body
- `500 Internal Server Error` - Server error

---

## Data Retrieval

### 4. List Processed Events

**Endpoint:** `GET /api/events`

**Description:** Retrieve all successfully processed events.

**Request:**
```bash
curl http://localhost:3000/api/events
```

**Response:**
```json
{
  "events": [
    {
      "id": "evt_1234567890",
      "fingerprint": "fp_abc123def456",
      "timestamp": "2026-05-03T10:30:45.123Z",
      "client_id": "client_A",
      "normalized": {
        "metric": "energy_consumption",
        "amount": 1200,
        "timestamp": "2024/01/01"
      }
    },
    {
      "id": "evt_1234567891",
      "fingerprint": "fp_xyz789uvw012",
      "timestamp": "2026-05-03T10:35:22.456Z",
      "client_id": "client_B",
      "normalized": {
        "metric": "carbon_emissions",
        "amount": 500,
        "timestamp": "2024/01/15"
      }
    }
  ]
}
```

**Status Code:** `200 OK`

---

### 5. List Failed Events

**Endpoint:** `GET /api/failed`

**Description:** Retrieve all failed or rejected events.

**Request:**
```bash
curl http://localhost:3000/api/failed
```

**Response:**
```json
{
  "failed": [
    {
      "id": "evt_0987654321",
      "timestamp": "2026-05-03T10:40:10.789Z",
      "error": "Simulated processing failure for testing",
      "source_data": {
        "source": "client_C",
        "payload": {
          "metric": "waste_reduction",
          "amount": "750",
          "timestamp": "2024/02/01"
        }
      }
    }
  ]
}
```

**Status Code:** `200 OK`

---

### 6. Get Aggregates

**Endpoint:** `GET /api/aggregates`

**Description:** Retrieve aggregated statistics from processed events. Supports filtering by client ID and date range.

**Request Parameters (Optional):**
- `client_id` - Filter by specific client
- `from` - Filter from date (YYYY-MM-DD format)
- `to` - Filter to date (YYYY-MM-DD format)

**Examples:**

*All Data:*
```bash
curl http://localhost:3000/api/aggregates
```

*By Client ID:*
```bash
curl http://localhost:3000/api/aggregates?client_id=client_A
```

*By Date Range:*
```bash
curl "http://localhost:3000/api/aggregates?from=2024-01-01&to=2024-12-31"
```

*By Client and Date Range:*
```bash
curl "http://localhost:3000/api/aggregates?client_id=client_A&from=2024-01-01&to=2024-12-31"
```

**Response:**
```json
{
  "aggregates": {
    "count": 5,
    "amount_total": 4150,
    "by_client": {
      "client_A": {
        "count": 2,
        "amount_total": 1800
      },
      "client_B": {
        "count": 2,
        "amount_total": 1500
      },
      "client_C": {
        "count": 1,
        "amount_total": 850
      }
    },
    "by_metric": {
      "energy_consumption": {
        "count": 2,
        "amount_total": 1800
      },
      "carbon_emissions": {
        "count": 2,
        "amount_total": 1500
      },
      "waste_reduction": {
        "count": 1,
        "amount_total": 850
      }
    }
  }
}
```

**Status Code:** `200 OK`

---

## Testing Guide

### Prerequisites

- Postman (or any REST client)
- Application running on `http://localhost:3000`
- Postman Collection file provided: `Postman_Collection.json`

### Importing the Collection

1. Open Postman
2. Click **Import** button
3. Select the `Postman_Collection.json` file
4. Collection will be imported with all pre-configured requests

### Test Workflow

1. **Health Check** - Verify server is running
   - Send: `GET /api/health`
   - Expected: `200 OK` with status "ok"

2. **Get Configuration** - Review required fields
   - Send: `GET /api/config`
   - Expected: List of required fields

3. **Submit Event (Success)** - Test normal event processing
   - Send: `POST /api/events` with valid event data
   - Expected: `200 OK` with event ID and fingerprint

4. **Submit Event (Failure Simulation)** - Test fault tolerance
   - Send: `POST /api/events?simulateFailure=true`
   - Expected: `202 Accepted` with error indicator

5. **List Processed Events** - View successful events
   - Send: `GET /api/events`
   - Expected: Array of processed events

6. **List Failed Events** - View failed events
   - Send: `GET /api/failed`
   - Expected: Array of failed events

7. **Get Aggregates** - Test analytics
   - Send: `GET /api/aggregates`
   - Expected: Aggregated statistics

8. **Aggregates with Filters** - Test filtering
   - Send: `GET /api/aggregates?client_id=client_A&from=2024-01-01&to=2024-12-31`
   - Expected: Filtered aggregates

---

## Response Formats

### Success Response

```json
{
  "code": 200,
  "message": "Success message",
  "data": {
    // Response specific data
  }
}
```

### Error Response

```json
{
  "code": 400,
  "message": "Error message",
  "error": "Error details"
}
```

### Data Structure

**Event Object:**
```json
{
  "id": "evt_unique_identifier",
  "fingerprint": "fp_hash_identifier",
  "timestamp": "ISO 8601 timestamp",
  "client_id": "string",
  "normalized": {
    "metric": "string",
    "amount": "number",
    "timestamp": "string"
  }
}
```

**Aggregates Object:**
```json
{
  "count": "number",
  "amount_total": "number",
  "by_client": {
    "client_id": {
      "count": "number",
      "amount_total": "number"
    }
  },
  "by_metric": {
    "metric_name": {
      "count": "number",
      "amount_total": "number"
    }
  }
}
```

---

## Error Handling

The API implements comprehensive error handling:

- **400 Bad Request** - Invalid JSON, missing required fields
- **202 Accepted** - Simulated failure (not a true error)
- **500 Internal Server Error** - Server-side issues

All error responses include:
- HTTP status code
- Error message
- Error details (if available)

---

## Notes

- All timestamps are in ISO 8601 format
- Amount values are normalized to numbers during processing
- Fingerprinting is used to detect duplicate events
- Failed events are stored separately for audit trails
- Aggregation supports real-time calculations
- The API is stateless and can be scaled horizontally

---

**API Version:** 1.0.0  
**Last Updated:** May 3, 2026  
**Environment:** Development
