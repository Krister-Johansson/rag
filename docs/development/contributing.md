# Contributing

Thank you for your interest in contributing to RAG Chat!

## Quick Links

- [Full Contributing Guide](https://github.com/Krister-Johansson/rag/blob/main/CONTRIBUTING.md)
- [Code of Conduct](https://github.com/Krister-Johansson/rag/blob/main/CODE_OF_CONDUCT.md)
- [Open Issues](https://github.com/Krister-Johansson/rag/issues)

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/rag.git
cd rag

# Install dependencies
npm install

# Start development servers
npx convex dev  # Terminal 1
npm run dev     # Terminal 2
```

## Available Scripts

| Command             | Description                 |
| ------------------- | --------------------------- |
| `npm run dev`       | Start Vite dev server       |
| `npx convex dev`    | Start Convex dev server     |
| `npm run build`     | Build for production        |
| `npm run typecheck` | Run TypeScript checks       |
| `npm run lint`      | Run ESLint                  |
| `npm run format`    | Check Prettier formatting   |
| `npm run check`     | Run all checks              |
| `npm run fix`       | Auto-fix lint/format issues |

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Run `npm run check` to verify everything passes
4. Push and open a Pull Request
5. Fill out the PR template
6. Wait for review

## Code Style

- TypeScript for type safety
- ESLint for linting
- Prettier for formatting

Run `npm run fix` to auto-fix most issues.
