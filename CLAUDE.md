# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a GraphQL crash course project built with Fastify and Mercurius. It demonstrates a basic GraphQL API for managing games, authors, and reviews with CRUD operations using MongoDB as the database.

## Architecture

- **index.js**: Main application entry point with Fastify server setup, GraphQL schema registration, resolvers, and database initialization
- **schema.js**: GraphQL schema definition with types (Game, Review, Author) and operations (Query, Mutation)
- **db/**: Database layer with MongoDB integration
  - **connection.js**: MongoDB client configuration
  - **queries.js**: Database query functions for all operations
  - **seed.json**: Initial data for development in JSON format
- **scripts/**: Database management scripts
  - **setup-db.js**: Creates indexes and seeds data if empty
  - **seed-db.js**: Force seeds the database
  - **reset-db.js**: Drops all collections
- **docker-compose.yml**: MongoDB and Grafana container setup

The application uses:
- Fastify as the web framework
- Mercurius for GraphQL integration
- MongoDB for persistent data storage
- Node.js 22 built-in environment variable loading

## Development Commands

Start Docker services:
```bash
docker-compose up -d  # Start MongoDB and Grafana
```

Database setup:
```bash
npm run db:setup   # Create indexes and seed if empty
npm run db:seed    # Force seed the database
npm run db:reset   # Drop all collections
```

Start the server:
```bash
npm start          # Production start
npm run dev        # Development with watch mode
```

The server runs on port 3000 with GraphiQL available at http://localhost:3000/graphiql
Grafana is available on port 3001 at http://localhost:3001

Package management:
```bash
pnpm install  # Install dependencies (uses pnpm-lock.yaml)
```

## GraphQL Schema

The API provides:
- **Queries**: Get games, authors, reviews (all or by ID)
- **Mutations**: Add, update, delete games
- **Relations**: Games ↔ Reviews ↔ Authors with automatic resolution

## Database Schema

- **authors**: _id (ObjectId), name (String), verified (Boolean)
- **games**: _id (ObjectId), title (String), platform (Array)
- **reviews**: _id (ObjectId), rating (Number), content (String), author_id (ObjectId), game_id (ObjectId)

## Development Notes

- Uses ES modules (`"type": "module"` in package.json)
- Requires Node.js 22+ for built-in `--env-file` support
- MongoDB runs on port 27017, Grafana on port 3001
- Database automatically initializes and seeds on first startup
- All mutations currently only support games (no author/review mutations implemented)
- Environment variables loaded from `.env` file
- MongoDB connection configured with sensible defaults