# Horse Federation System Architecture

## Overview

This project is an official Equestrian Federation Management System for horse identity, registration, and health management.

It will be implemented as:
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express.js
- Database: MySQL
- ORM: Prisma
- Authentication: JWT
- File uploads: local storage for development, with an extensible cloud storage adapter later

## Architecture Decisions

### 1. Backend stack choice

- Express.js is a lightweight, battle-tested HTTP server with an ecosystem well-suited for REST APIs.
- Prisma is selected as the ORM because it provides:
  - strong MySQL support
  - type-safe database access in TypeScript
  - migration tooling for production-ready schema evolution
  - clean relation modeling for normalized data
  - good developer DX and maintainability for long-lived federation systems

Drizzle ORM is a capable alternative, but Prisma is the safer choice for a national federation platform due to its maturity, larger ecosystem, and stronger migration support.

### 2. File structure

Backend modules:
- `config/` for environment and database configuration
- `controllers/` for request handling
- `middleware/` for auth, validation, and file upload policies
- `models/` for data access and ORM schema artifacts
- `routes/` for API endpoints and versioning
- `services/` for domain business logic and workflow orchestration
- `utils/` for shared helpers, error handling, and response formatting
- `uploads/` for local file storage of horse documents and photos

Frontend modules:
- `api/` for client-side API adapters
- `components/` for reusable UI pieces
- `pages/` for page-level views and routing targets
- `hooks/` for reusable React logic
- `context/` for auth and app state providers
- `routes/` for route definitions and guards
- `layouts/` for common page shells and navigation

### 3. API design

- REST API using versioned routes: `/api/v1/...`
- Separate controllers for auth, users, clubs, horses, health records, documents, and submissions
- Role-based access control with `Federation Admin` and `Club User`
- Clear status workflow for horse registration: `draft -> submitted -> under_review -> approved/rejected`

### 4. Database design

The database is normalized with clear foreign keys and indexes. The core entities are:
- `User`
- `Club`
- `Horse`
- `HealthRecord`
- `Document`
- `Submission`

Relationships:
- A `Club` can have many `User` accounts and many `Horse` registrations.
- A `User` belongs to a `Club` and can submit horses.
- A `Horse` belongs to one `Club`, has one owner, and may have many `HealthRecord` and `Document` entries.
- A `Submission` tracks the federation approval workflow for a `Horse`.

## Next step

- Implement the Prisma schema and initial backend package manifest
- Add API route scaffolding for auth, horse registration, and workflow management
