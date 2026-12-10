<a id="top"></a>

# Blog App

A full-stack blog application where users can publish blog posts, comment on posts and like them.
The backend was built from scratch on the **Nucleus Platform** (`nucleus-core-ts`).

## Table of Contents

- [Tech Stack](#tech-stack)
- [Requirements](#requirements)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Make Commands](#make-commands)
- [Features](#features)
- [Project Structure](#project-structure)
- [Application Settings](#application-settings)
- [Database Model](#database-model)
  - [posts table](#posts-table)
  - [comments table](#comments-table)
  - [likes table](#likes-table)
  - [Nucleus base columns](#nucleus-base-columns)
  - [Foreign Key Mapping (DB Mapping)](#foreign-key-mapping-db-mapping)
- [API Overview](#api-overview)

## Tech Stack

| Layer           | Technology                                     |
| --------------- | ---------------------------------------------- |
| Backend         | Bun, Nucleus (`nucleus-core-ts`), Drizzle ORM  |
| Frontend        | Next.js 16, React 19, Tailwind CSS 4, Recharts |
| Database        | PostgreSQL 17                                  |
| Cache / session | Redis 7 (session, refresh token, rate limit)   |
| Infrastructure  | Docker, Docker Compose, Makefile               |
| Code quality    | Biome (lint + format), TypeScript              |

[↑ Back to top](#top)

## Requirements

- [Docker](https://www.docker.com/) and Docker Compose
- `make`

[↑ Back to top](#top)

## Setup

1. Copy the environment variable template:

   ```bash
   cp backend/.env.example backend/.env
   ```

2. Replace the `JWT_*` and `GODMIN_*` values in `backend/.env` with your own values.

3. Start the application:

   Development environment:

   ```bash
   make dev
   ```

   Production environment:

   ```bash
   make prod
   ```

Once the services are up:

| Service                    | Address                    |
| -------------------------- | -------------------------- |
| Frontend                   | http://localhost:3000      |
| Backend API                | http://localhost:4000      |
| API documentation (Swagger) | http://localhost:4000/docs |

> To try the app, first create an account on the `/register` page.

[↑ Back to top](#top)

## Environment Variables

`backend/.env` (template: `backend/.env.example`):

| Variable                          | Description                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                    | PostgreSQL connection string                                                                                 |
| `REDIS_HOST`, `REDIS_PORT`        | Redis connection                                                                                             |
| `JWT_ACCESS_SECRET`               | Access token signing key                                                                                     |
| `JWT_REFRESH_SECRET`              | Refresh token signing key                                                                                    |
| `JWT_SESSION_SECRET`              | Required by Nucleus at startup; unused in practice because the session token is an opaque id stored in Redis |
| `GODMIN_EMAIL`, `GODMIN_PASSWORD` | Super admin account created on first startup (for administration only)                                       |
| `PORT`                            | API port (default `4000`)                                                                                    |

`frontend/.env` (template: `frontend/.env.example`):

| Variable       | Description     |
| -------------- | --------------- |
| `API_BASE_URL` | Backend address |

[↑ Back to top](#top)

## Make Commands

| Command              | Description                                                                     |
| -------------------- | ------------------------------------------------------------------------------- |
| `make` / `make help` | Lists all commands                                                              |
| `make dev`           | Starts the development environment with hot reload                              |
| `make up`            | Starts the development environment in the background without building           |
| `make rebuild`       | Rebuilds the dev images and starts them (after `package.json` / `Dockerfile` changes) |
| `make prod`          | Builds the production images and starts them in the background                 |
| `make build`         | Builds the production images only                                               |
| `make down`          | Stops the containers (data is kept)                                             |
| `make logs`          | Follows the logs of all services                                                |
| `make ps`            | Shows running services                                                          |
| `make clean`         | Removes containers **and volumes** (database and uploaded files are lost)       |
| `make test`          | Runs the backend and frontend unit tests (`bun test`)                           |

[↑ Back to top](#top)

## Features

- **Authentication:** Register, login, logout; access + refresh tokens, sessions stored in Redis, "remember me"
- **Authorization:** Role and claim based. Users can only edit and delete their own posts, comments and likes
- **Blog posts:** Create, edit, delete, list; detail page by slug; cover image upload
- **Comments:** Add comments on the post detail page and delete your own comments
- **Likes:** Like / unlike (a user can like a post only once)
- **Profile:** Edit profile details, change password, the user's posts
- **Extra pages:** Most liked posts, recommended posts, managing your own posts (Stories), like statistics for recent days (Stats)
- **Security and validation:** Field-level validation and sanitization (trim, slugify), password policy, rate limiting, file type and size limits (JPEG/PNG/WebP, max 5 MB)

[↑ Back to top](#top)

## Project Structure

```
blog-app/
├── backend/
│   ├── src/
│   │   ├── config.json          # Nucleus configuration: entities, auth, permissions, storage
│   │   ├── config.nucleus.json  # JSON schema for config.json (editor autocompletion)
│   │   ├── index.ts             # Server entry point
│   │   └── drizzle/             # Generated from config.json (not committed to git)
│   ├── tests/                   # Backend unit tests (config validation)
│   ├── uploads/                 # Uploaded files, local storage (not committed to git)
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── _components/         # Shared components (Header, PostForm, SideBar, MostLiked...)
│   │   ├── posts/[slug]/        # Post detail, comments, like button, recommended posts
│   │   ├── new-post/            # New post
│   │   ├── edit-post/[id]/      # Edit post
│   │   ├── login/, register/    # Authentication pages
│   │   ├── profile/             # Profile card and password change
│   │   ├── stories/             # The user's own posts
│   │   ├── stats/               # Like statistics
│   │   ├── layout.tsx           # Shared page layout
│   │   └── page.tsx             # Home page (post list)
│   ├── lib/api/                 # Nucleus client
│   │   ├── config.ts            # Copy of the backend config (updated with sync-config)
│   │   ├── endpoints.ts         # Typed endpoints generated from the config
│   │   ├── factory.ts           # Server-side (server component) API client
│   │   └── hook.ts              # API hook for client components (useApiActions)
│   ├── scripts/sync-config.ts   # Copies the backend config to the frontend
│   ├── tests/                   # Frontend unit tests (excerpt, password, slug)
│   └── Dockerfile
├── docker-compose.yml           # Production-like environment
├── docker-compose.dev.yml       # Development (hot reload) overrides
└── Makefile                     # Shortcut commands (see Make Commands)
```

To update the frontend types after the backend `config.json` changes:

```bash
cd frontend && bun run sync-config
```

[↑ Back to top](#top)

## Application Settings

All settings live in `backend/src/config.json`. Sensitive values (secrets, passwords, connection strings) are not written
in the file; the name of the environment variable is written instead and the value is read from the `.env` file.

**General**

| Setting              | Value            | Description                                  |
| -------------------- | ---------------- | -------------------------------------------- |
| `appId`              | `blog-app`       | Application identifier                       |
| `mode`               | `production`     | Run mode                                     |
| `logging.level`      | `info`           | Log level                                    |
| `rateLimit.strategy` | `sliding-window` | Rate limiting strategy (sliding window)      |
| `monitoring.enabled` | `true`           | Nucleus monitoring (metrics) feature enabled |

**Authentication (`authentication`)**

| Setting                                | Value       | Description                                                          |
| -------------------------------------- | ----------- | -------------------------------------------------------------------- |
| `defaultRole`                          | `blog-user` | Role assigned to every registered user                               |
| `accessToken.expiresIn`                | `15m`       | Access token lifetime (15 minutes)                                   |
| `refreshToken.expiresIn`               | `7d`        | Refresh token lifetime (7 days)                                      |
| `sessionToken.expiresIn`               | `30d`       | Session lifetime (30 days)                                           |
| `login.rememberMe`                     | `true`      | "Remember me" option enabled                                         |
| `register.createProfileOnRegister`     | `true`      | A profile is created automatically on register (with first/last name) |
| `me.includeProfile`, `me.includeRoles` | `true`      | The `/auth/me` response also returns the profile and roles           |

**Password policy (`authentication.passwordPolicy`)**

| Rule                     | Value |
| ------------------------ | ----- |
| Minimum length           | 8     |
| Uppercase letter required | Yes   |
| Lowercase letter required | Yes   |
| Number required          | Yes   |
| Block common passwords   | Yes   |

**Authorization (`authorization`)**

| Setting          | Value                                           | Description                                                      |
| ---------------- | ----------------------------------------------- | ---------------------------------------------------------------- |
| `autoSeedClaims` | `true`                                          | Claims are created automatically at startup                      |
| `publicPaths`    | `/auth/login`, `/auth/register`, `GET /cdn/:id` | Paths accessible without logging in                              |
| `seed.roles`     | `blog-user`                                     | Role created at startup                                          |
| Scope            | `user_id=self:id`, `uploaded_by=self:id`        | Users can only act on their own records and files                |

**File uploads (`storage`)**

| Setting             | Value                                   | Description                          |
| ------------------- | --------------------------------------- | ------------------------------------ |
| `provider`          | `local`                                 | Files are saved to the server's disk |
| `basePath`          | `./uploads`                             | Storage folder                       |
| `maxFileSizeBytes`  | `5242880`                               | Max 5 MB                             |
| `allowedMimeTypes`  | `image/jpeg`, `image/png`, `image/webp` | Allowed file types                   |
| `formData.maxFiles` | `1`                                     | Max 1 file per request               |
| `cdn.basePath`      | `/cdn`                                  | Path images are served from          |
| `cdn.cacheMaxAge`   | `86400`                                 | Browser cache duration (1 day)       |
| `cdn.corsOrigins`   | `http://localhost:3000`                 | Frontend origin allowed to use the CDN |

[↑ Back to top](#top)

## Database Model

The `users`, `profiles`, `files` and role/claim tables are provided by Nucleus.
The `posts`, `comments` and `likes` tables are defined in `backend/src/config.json`.
Every table includes the Nucleus [base columns](#nucleus-base-columns).

```mermaid
erDiagram
    users ||--o{ posts : "writes"
    users ||--o{ comments : "writes"
    users ||--o{ likes : "likes"
    posts ||--o{ comments : "has"
    posts ||--o{ likes : "receives"
    files |o--o{ posts : "cover image"

    posts {
        uuid id PK
        varchar title "3-200 characters"
        text content "1-20000 characters"
        varchar slug UK
        uuid user_id FK
        uuid cover_image FK "nullable"
    }
    comments {
        uuid id PK
        text content "1-1000 characters"
        uuid user_id FK
        uuid post_id FK
    }
    likes {
        uuid id PK
        uuid user_id FK
        uuid post_id FK
    }
```

### posts table

Stores blog posts.

| Column        | Type         | Required | Description                                                          | References |
| ------------- | ------------ | -------- | -------------------------------------------------------------------- | ---------- |
| `title`       | varchar(200) | Yes      | Post title, 3-200 characters, leading/trailing whitespace is trimmed | –          |
| `content`     | text         | Yes      | Post content, 1-20000 characters                                     | –          |
| `slug`        | varchar(255) | Yes      | Unique name used in the URL (`/posts/:slug`), slugified automatically | –          |
| `user_id`     | uuid         | Yes      | Owner of the post                                                    | `users.id` |
| `cover_image` | uuid         | No       | Cover image                                                          | `files.id` |

- Index: `user_id` (to list a user's posts quickly)
- Unique: `slug`
- `PUT` is disabled; updates are done with `PATCH`.

[↑ Back to top](#top)

### comments table

Stores comments on posts.

| Column    | Type | Required | Description                       | References |
| --------- | ---- | -------- | --------------------------------- | ---------- |
| `content` | text | Yes      | Comment text, 1-1000 characters   | –          |
| `user_id` | uuid | Yes      | User who wrote the comment        | `users.id` |
| `post_id` | uuid | Yes      | Post the comment belongs to       | `posts.id` |

- Index: `post_id` (to list a post's comments), `user_id`
- `PUT` and `PATCH` are disabled; comments cannot be edited, only deleted.

[↑ Back to top](#top)

### likes table

Stores which user liked which post. Each row is one like.

| Column    | Type | Required | Description          | References |
| --------- | ---- | -------- | -------------------- | ---------- |
| `user_id` | uuid | Yes      | User who liked       | `users.id` |
| `post_id` | uuid | Yes      | Post that was liked  | `posts.id` |

- Unique index: `unique_user_post_like` → `(post_id, user_id)`. A user can like a post at most once.
- A post's like count is the number of rows in `likes` with that `post_id`.
- `PUT` and `PATCH` are disabled; like = `POST`, unlike = `DELETE`.

[↑ Back to top](#top)

### Nucleus base columns

Because of `add_base_columns: true`, Nucleus adds these columns to every table:

| Column       | Type        | Description                                   |
| ------------ | ----------- | --------------------------------------------- |
| `id`         | uuid        | Primary key, generated automatically          |
| `created_at` | timestamptz | Creation time                                 |
| `updated_at` | timestamptz | Last update time                              |
| `is_active`  | boolean     | Whether the record is active (default `true`) |
| `created_by` | uuid        | User who created the record                   |
| `updated_by` | uuid        | User who last updated the record              |

[↑ Back to top](#top)

### Foreign Key Mapping (DB Mapping)

All relations between tables and what happens when the referenced record is deleted:

| Source column       | Target column | On delete (`ON DELETE`) | Meaning                                                         |
| ------------------- | ------------- | ----------------------- | --------------------------------------------------------------- |
| `posts.user_id`     | `users.id`    | `CASCADE`               | If the user is deleted, their posts are deleted too             |
| `posts.cover_image` | `files.id`    | `SET NULL`              | If the image is deleted, the post stays and `cover_image` becomes `NULL` |
| `comments.user_id`  | `users.id`    | `CASCADE`               | If the user is deleted, their comments are deleted too          |
| `comments.post_id`  | `posts.id`    | `CASCADE`               | If the post is deleted, its comments are deleted too            |
| `likes.user_id`     | `users.id`    | `CASCADE`               | If the user is deleted, their likes are deleted too             |
| `likes.post_id`     | `posts.id`    | `CASCADE`               | If the post is deleted, its likes are deleted too               |
| `profiles.user_id`  | `users.id`    | – (Nucleus)             | Every user has one profile                                      |
| `files.uploaded_by` | `users.id`    | – (Nucleus)             | User who uploaded the file                                      |

`snake_case` column names in the database are used as `camelCase` in the code generated by Drizzle
(for example `user_id` → `userId`, `cover_image` → `coverImage`).

[↑ Back to top](#top)

## API Overview

Endpoints are generated automatically by Nucleus from the `config.json` file.
For the path, parameter and response details of every endpoint, see: **http://localhost:4000/docs**

| Resource | Allowed operations                                    | Public                        | Login required                           |
| -------- | ----------------------------------------------------- | ----------------------------- | ---------------------------------------- |
| Auth     | register, login, refresh, logout, me, password change | register, login, refresh      | logout, me, password change              |
| Posts    | GET, POST, PATCH, DELETE                              | GET                           | POST, PATCH, DELETE (own posts only)     |
| Comments | GET, POST, DELETE                                     | GET                           | POST, DELETE (own comments only)         |
| Likes    | GET, POST, DELETE                                     | GET                           | POST, DELETE (own likes only)            |
| Profiles | GET, PATCH                                            | –                             | GET, PATCH (own profile only)            |
| Files    | GET, POST (upload)                                    | `GET /cdn/:id` (image delivery) | GET, POST (own uploads only)           |

Permissions are restricted by the claims assigned to the `blog-user` role and the `user_id=self:id` scope.
This way the "users can only modify their own records" rule is enforced on the backend without writing separate code for each endpoint.

[↑ Back to top](#top)
