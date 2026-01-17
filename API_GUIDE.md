# Event Management API – Client Integration Guide

This document is intended for frontend, iOS, and Android developers integrating with the Event Management backend.

---

## Base URLs

| Environment | Base URL |
|------------|----------|
| **Local** | `http://localhost:3000` |
| **Docker** | `http://localhost:3000` |

---

## Authentication

No authentication is required for this version of the API.

---

## Data Conventions

- **IDs**: UUID v4 strings
- **Dates**: ISO-8601 formatted strings (UTC)
  - Example: `2026-02-01T10:00:00Z`
- **Responses**: JSON format
- **Pagination**: Supported via `page` and `limit` query parameters

---

## Swagger / OpenAPI

- **Swagger UI**:  
  [http://localhost:3000/docs](http://localhost:3000/docs)

- **OpenAPI JSON** (for SDK generation):  
  [http://localhost:3000/docs-json](http://localhost:3000/docs-json)

---

## API Endpoints

### 1️⃣ Get Categories

Used to populate category dropdowns.

- **Endpoint**: `GET /categories`
- **Response**:

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Technology"
  },
  {
    "id": "770e8400-e29b-41d4-a716-446655441111",
    "name": "Design"
  }
]
```

---

### 2️⃣ Get Events (List)

Retrieve a paginated list of events, optionally filtered by category.

- **Endpoint**: `GET /events`
- **Query Parameters**:
  - `page` (optional, default: 1): Page number
  - `limit` (optional, default: 10): Items per page
  - `categoryId` (optional): Filter by category UUID

- **Response**:

```json
{
  "page": 1,
  "limit": 10,
  "data": [
    {
      "id": "event-uuid",
      "name": "Tech Meetup",
      "description": "Monthly tech event",
      "start_date_time": "2026-02-01T10:00:00Z",
      "end_date_time": "2026-02-01T12:00:00Z",
      "categories": [
        {
          "id": "cat-uuid",
          "name": "Technology"
        }
      ]
    }
  ]
}
```

---

### 3️⃣ Check for Overlaps

Check if a proposed time slot overlaps with existing events. **Call this before creating or updating an event.**

- **Endpoint**: `POST /check-overlap`
- **Request Body**:

```json
{
  "start_date_time": "2026-02-01T10:00:00Z",
  "end_date_time": "2026-02-01T12:00:00Z"
}
```

- **Response** (No Overlap):
```json
{
  "overlaps": false,
  "conflicting_event": null
}
```

- **Response** (Overlap Detected):
```json
{
  "overlaps": true,
  "conflicting_event": {
    "id": "existing-event-uuid",
    "name": "Team Lunch",
    "start_date_time": "2026-02-01T09:00:00Z",
    "end_date_time": "2026-02-01T11:00:00Z"
  }
}
```

---

### 4️⃣ Create Event

Create a new scheduled event. Fails if an overlap is detected.

- **Endpoint**: `POST /create-event`
- **Request Body**:

```json
{
  "name": "Quarterly Planning",
  "description": "Q2 goals and roadmap",
  "start_date_time": "2026-03-01T09:00:00Z",
  "end_date_time": "2026-03-01T17:00:00Z",
  "categoryIds": [
    "uuid-category-1",
    "uuid-category-2"
  ]
}
```

- **Response**: Returns the created event object (same structure as in Get Events).

---

### 5️⃣ Update Event

Update an existing event. Fails if the new time overlaps with another event (excluding itself).

- **Endpoint**: `PATCH /update-event/:id`
- **URL Parameter**: `id` (UUID of event to update)
- **Request Body**: Same as **Create Event**.
- **Response**: Returns the updated event object.

---

### 6️⃣ Delete Event

Permanently remove an event.

- **Endpoint**: `DELETE /delete-event/:id`
- **URL Parameter**: `id` (UUID of event to delete)
- **Response**:

```json
{
  "message": "Event deleted successfully"
}
```
