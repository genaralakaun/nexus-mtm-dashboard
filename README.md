# Nexus MTM Dashboard

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/genaralakaun/nexus-mtm-game-coin-reseller-dashboard)

A production-ready full-stack dashboard template built with React, TypeScript, Tailwind CSS, and Cloudflare Workers. Features a modern UI with shadcn/ui components, sidebar navigation, dark/light theme support, and a scalable backend using Durable Objects for multi-tenant data persistence (users, chats, etc.).

## ✨ Key Features

- **Modern UI**: Responsive design with Tailwind CSS, shadcn/ui components, and custom animations.
- **Full-Stack**: React frontend with Tanstack Query, Hono backend on Cloudflare Workers.
- **Data Persistence**: Durable Objects for entities (Users, ChatBoards) with indexing for listings.
- **Theme Support**: Automatic dark/light mode with persistence.
- **Developer Experience**: Hot reload, type-safe TypeScript, error boundaries, and API client.
- **Performance**: Optimized for edge deployment, with SSR support via Workers Sites.
- **Extensible**: Easy to add routes (`worker/user-routes.ts`), entities (`worker/entities.ts`), and pages.

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide icons, Tanstack Query, React Router, Sonner (toasts), Framer Motion.
- **Backend**: Cloudflare Workers, Hono, Durable Objects (multi-entity storage).
- **Styling**: Tailwind CSS, Tailwind Animate, CSS variables for theming.
- **Utils**: clsx, Zod, Immer, UUID.
- **Dev Tools**: Bun, ESLint, Wrangler.

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed (≥1.0)
- [Cloudflare CLI (Wrangler)](https://developers.cloudflare.com/workers/wrangler/install/) (optional for local dev)

### Installation

1. Clone the repository.
2. Install dependencies:

   ```bash
   bun install
   ```

3. Run in development mode:

   ```bash
   bun dev
   ```

   Opens at `http://localhost:3000` (or `$PORT`).

### Explore the Demo

- Visit `/` for the homepage.
- API endpoints: `/api/health`, `/api/users`, `/api/chats`, etc.
- Theme toggle in top-right.
- Sidebar demo (collapsible on mobile).

## 💻 Development

### Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start dev server (Vite + Workers preview) |
| `bun build` | Build for production |
| `bun lint` | Run ESLint |
| `bun preview` | Local preview of production build |
| `bun cf-typegen` | Generate Worker types |
| `bun deploy` | Build + deploy to Cloudflare |

### Project Structure

```
├── src/              # React app
│   ├── components/   # UI components (shadcn/ui + custom)
│   ├── pages/        # Route pages
│   └── hooks/lib/    # Custom hooks & utils
├── worker/           # Cloudflare Workers backend
│   ├── entities.ts   # Durable Object entities
│   └── user-routes.ts # Custom API routes
├── shared/           # Shared types
└── package.json      # Bun scripts & deps
```

### Adding Features

1. **New API Route**: Edit `worker/user-routes.ts`.
2. **New Page**: Add to `src/pages/` and update `src/main.tsx` router.
3. **New Entity**: Extend `IndexedEntity` in `worker/entities.ts`, add routes.
4. **UI Components**: Use shadcn CLI or copy from `src/components/ui/`.

### Local Worker Testing

```bash
# Preview full stack
bun dev

# Or deploy to preview
wrangler deploy --name preview-$(date +%s)
```

## ☁️ Deployment

Deploy to Cloudflare Workers with one command:

```bash
bun deploy
```

This builds the frontend assets and deploys the Worker + static assets.

### Manual Deployment

1. Login: `wrangler login`
2. Deploy: `wrangler deploy`
3. Custom domain: Edit `wrangler.jsonc`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/genaralakaun/nexus-mtm-game-coin-reseller-dashboard)

### Environment Variables

No env vars required. For production, configure in Wrangler dashboard.

## 🤝 Contributing

1. Fork & clone.
2. Install: `bun install`.
3. Create feature branch.
4. Lint: `bun lint`.
5. PR to `main`.

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

## 🙌 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [shadcn/ui](https://ui.shadcn.com/)
- Report issues: GitHub Issues.

Built with ❤️ for Cloudflare Workers.