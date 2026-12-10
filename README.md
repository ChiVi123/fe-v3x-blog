# TẠP. Frontend

Web client for **TẠP.**, a fictional Vietnamese online magazine built as a full-stack portfolio project. It includes a public reading experience and a CMS for administrators. The UI was designed with AI tools and then implemented by hand.

- Backend API: [be-v3x-blog](https://github.com/ChiVi123/be-v3x-blog)
- Docker setup (run the whole stack): [docker-v3x-blog](https://github.com/ChiVi123/docker-v3x-blog)

## Highlights

- **Next.js 16 App Router** with Cache Components, React Compiler and `standalone` output. Pages are Server Components; client components are used only where interactivity is needed.
- **Cached server data** with tag-based revalidation (`posts`, `categories`), refreshed after every CMS change.
- **Token handling done carefully**: the access token lives only in memory, the refresh token is an httpOnly cookie. Concurrent 401s share a single refresh call, and Web Locks coordinate multiple tabs because the backend rotates refresh tokens.
- **Reading experience**: progress bar, adjustable font size, "resume reading" bar, bookmarks stored on the device, light/dark theme, keyboard shortcuts (`/` or `Ctrl+K` opens search).
- **Debounced, accent-insensitive search** with request cancellation.
- **Validated forms** with React Hook Form and Zod, mirroring the backend rules.
- **Accessibility and polish**: skip link, labelled controls, reduced-motion support, responsive layout, custom error pages (including a self-contained `global-error`).

## Features

**Public site**
- Home page: featured post, category marquee, recent posts, topics, newsletter box
- Archive with category filter and "load more" (state kept in the URL)
- Post page with comments (create, delete, like), related posts and author box
- Author pages with profile editing (username, bio, avatar) and password change
- Saved posts, search overlay, login and registration

**CMS (`/quan-tri`, admins only)**
- Dashboard with post/user/category statistics
- Posts: list with filters and sorting, create, edit, thumbnail upload, publish/unpublish, delete
- Categories: create, rename, delete
- Users: search, filter, promote/demote, ban/unban, with confirmation dialogs

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui (Base UI) · React Hook Form · Zod · next-themes · lucide-react · Bun · Biome · Docker

## Project structure

```
src/
├── app/                routes: (site) public pages, quan-tri CMS, error pages
├── components/
│   ├── feature/        page-specific components
│   ├── shared/         reusable components and providers
│   ├── layouts/        site header/footer and CMS sidebar
│   └── ui/             shadcn primitives
├── hooks/              custom hooks (auth, comments, search, toasts, reading store)
├── lib/                utilities, Zod schemas, error-message mappers
├── service/
│   ├── client/         API client with auth and refresh logic
│   └── server/         cached server-side data fetching and revalidation
└── types/              shared TypeScript types
docs/                   coding conventions (components, hooks, links, images, ...)
```

The conventions in `docs/` and `AGENTS.md` are enforced during development, including when working with AI coding assistants.

## Getting started

Requirements: [Bun](https://bun.sh) and a running instance of the [backend](https://github.com/ChiVi123/be-v3x-blog).

```bash
bun install
echo "API_URL=http://localhost:8080" > .env.nest-dev
bun run dev:nest         # http://localhost:3000
```

Requests to `/api/*` are proxied to `API_URL` by Next.js rewrites, so the browser never talks to the API origin directly and no CORS setup is needed in development.

### Environment variables

| Variable | Default | Notes |
|---|---|---|
| `API_URL` | `http://localhost:8080` | Backend base URL. Used by server-side fetches and by the `/api/*` rewrites |

## Scripts

| Script | Purpose |
|---|---|
| `bun run dev:nest` | Dev server using `.env.nest-dev` |
| `bun run dev:nest-docker` | Dev server using `.env.nest-docker` |
| `bun run build` / `bun run start` | Production build and server |
| `bun run lint` | Biome check |
| `bun run format` | Biome format |

## Deployment

The `Dockerfile` builds a standalone Node image. To run the full stack (frontend, backend and PostgreSQL) with one command, see [docker-v3x-blog](https://github.com/ChiVi123/docker-v3x-blog).

## Known limitations

- Site content (the quote section on the home page, the pull quote inside posts) is still static placeholder text.
- Saved posts and reading progress are stored in the browser only (`localStorage`).
- The newsletter form is a UI demo and does not send data anywhere.

## Related repositories

- Backend API: [be-v3x-blog](https://github.com/ChiVi123/be-v3x-blog)
- Docker Compose: [docker-v3x-blog](https://github.com/ChiVi123/docker-v3x-blog)