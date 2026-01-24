# RAG Chat Application

[![GitHub](https://img.shields.io/github/license/Krister-Johansson/rag)](https://github.com/Krister-Johansson/rag)
[![PR Checks](https://github.com/Krister-Johansson/rag/actions/workflows/pr-checks.yml/badge.svg)](https://github.com/Krister-Johansson/rag/actions/workflows/pr-checks.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-93.9%25-blue)](https://github.com/Krister-Johansson/rag)

> **Proof of Concept** — This project was built as a proof of concept to demonstrate RAG (Retrieval-Augmented Generation) capabilities using Convex and AI agents. It is not intended for production use without further development and testing.

A modern RAG-powered chat application built with React, Convex, and AI agents. Upload documents, and chat with an AI that can retrieve relevant context from your uploaded files.

## Tech Stack

| Package                                                     | Description                                     |
| ----------------------------------------------------------- | ----------------------------------------------- |
| [Convex](https://convex.dev/)                               | Backend platform with real-time sync            |
| [@convex-dev/agent](https://github.com/get-convex/agent)    | AI agent framework for Convex                   |
| [@convex-dev/rag](https://github.com/get-convex/convex-rag) | RAG (Retrieval-Augmented Generation) for Convex |
| [TanStack Router](https://tanstack.com/router)              | Type-safe routing for React                     |
| [React](https://react.dev/)                                 | UI library                                      |
| [Vite](https://vite.dev/)                                   | Build tool and dev server                       |
| [Tailwind CSS](https://tailwindcss.com/)                    | Utility-first CSS framework                     |
| [shadcn/ui](https://ui.shadcn.com/)                         | Re-usable UI components                         |
| [OpenRouter](https://openrouter.ai/)                        | AI model provider                               |

## Prerequisites

- Node.js (v18 or higher)
- A [Convex](https://convex.dev/) account
- An [OpenRouter](https://openrouter.ai/) API key

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Krister-Johansson/rag.git
cd rag
```

1. Install dependencies:

```bash
npm install
```

1. Set up environment variables by creating a `.env.local` file:

```bash
# OpenRouter API key for AI models
OPENROUTER_API_KEY=your_openrouter_api_key
```

1. Set up Convex (this will prompt you to log in and create a project):

```bash
npx convex dev
```

## Development

Start the development servers (run these in separate terminals):

**Terminal 1 — Convex backend:**

```bash
npx convex dev
```

**Terminal 2 — Vite frontend:**

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command                | Description                                           |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                             |
| `npx convex dev`       | Start the Convex dev server                           |
| `npm run build`        | Build for production                                  |
| `npm run preview`      | Preview the production build                          |
| `npm run typecheck`    | Run TypeScript type checking                          |
| `npm run lint`         | Run ESLint                                            |
| `npm run format`       | Check code formatting with Prettier                   |
| `npm run format:write` | Format code with Prettier                             |
| `npm run check`        | Run all checks (typecheck, lint, format, test, build) |
| `npm run fix`          | Auto-fix linting and formatting issues                |

## Documentation

Full documentation is available at [https://krister-johansson.github.io/rag/](https://krister-johansson.github.io/rag/)

To run documentation locally:

```bash
npm run docs:dev
```

## Contributing

Contributions are welcome! Please read the [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.

## License

MIT

---

Made with :heart: by [Krister Johansson](https://github.com/Krister-Johansson)
