# Events Management – Fullstack Assessment

This project is a full-stack Events Management application built as part of a technical assessment.
It demonstrates clean backend design, raw SQL usage, transactional safety, and a modern React-based UI.


## Backend

The backend is a NestJS application that provides a REST API for managing events.
It uses raw SQL queries to interact with the database and provides transactional safety.

## Frontend

The frontend is a React application that provides a modern UI for managing events.
It uses the NestJS API to interact with the backend and provides a clean and intuitive user experience.

## Clone the repository

```bash
git clone <repo-url>
cd events-assessment
```

Run everything using Docker (recommended)

```bash
docker compose up -d --build
```

## Access the applications

Frontend	http://localhost:5173
pgAdmin	http://localhost:5050
Swagger Docs	http://localhost:3000/docs

pgAdmin is preconfigured to auto-connect to the Postgres container.

## Areas of Focus & Problems Solved

I focused primarily on:

## Backend

- Data integrity & correctness
- Overlapping event prevention
- Transactional safety using raw SQL
- Clear API contracts for frontend & mobile clients
- Optimizing repeated reads (categories caching)

## Frontend

- Simple, intuitive UX
- Fast filtering and event listing
- Reusable, component-based architecture
- Clean separation between pages, components, and API logic

## Trade-offs Made (and Why)

| Decision                       | Trade-off                                   |
| ------------------------------ | ------------------------------------------- |
| Raw SQL instead of ORM         | More code, but full control and performance |
| In-memory cache for categories | Faster reads, but resets on restart         |
| No auth system                 | Kept scope aligned with requirements        |
| Single-page frontend           | Simpler UX, faster delivery                 |

## Weakest Part of the Solution

- In-memory category cache
- How I would improve it
## With more time, I would:
- Use Redis or a DB-backed cache
- Add cache invalidation strategy
- Add background refresh jobs

## Time Spent on the Project

- 10–12 hours total, broken down roughly as:
- Backend design & SQL logic: 6 hours
- Docker & migrations: 2 hours
- Frontend UI & integration: 3 hours
- Documentation & cleanup: 1 hour

## Libraries & Tools Used (and Why)

### Backend

- NestJS – structured, scalable Node.js framework
- pg (node-postgres) – lightweight, raw SQL access
- Swagger (OpenAPI) – API documentation & testing
- Docker / Docker Compose – reproducible environment

## Frontend

- React + Vite – fast dev experience
- Ant Design (antd) – polished UI components
- Tailwind CSS – utility styling
- React Router – client-side routing

## Code & Dependency Attribution

- No backend code was copied directly.
- SQL patterns (overlap checks, transactions) follow standard PostgreSQL best practices.
- UI patterns follow Ant Design documentation.
- All logic was implemented manually.

## Scalability Considerations (Backend)

- The backend was designed with scalability in mind:
- Stateless API → horizontally scalable
- Transactional writes → safe concurrent operations
- Indexed queries (start_time, end_time)
- Separation of read vs write concerns
- Raw SQL → predictable performance
- Category caching → reduced DB load

## With more time:

- Add pagination metadata
- Add Redis caching
- Add read replicas

## UI & UX Design Approach

- The UI was designed to be:
- Minimal and intuitive
- Mobile-friendly
- Low cognitive load

### Key choices:

- Card-based event layout
- Tag-based category display
- Clear date formatting
- Confirmation before destructive actions
- Empty states for clarity
- Ant Design was chosen to ensure visual consistency and accessibility.