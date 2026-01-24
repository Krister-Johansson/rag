# Contributing to RAG Chat Application

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md) to help maintain a welcoming community.

## Getting Started

### Prerequisites

- Node.js v18 or higher
- A [Convex](https://convex.dev/) account
- An [OpenRouter](https://openrouter.ai/) API key

### Development Setup

1. Fork the repository
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR_USERNAME/rag.git
   cd rag
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file with your API keys:

   ```bash
   OPENROUTER_API_KEY=your_openrouter_api_key
   ```

5. Start the development servers:

   ```bash
   # Terminal 1 - Convex backend
   npx convex dev

   # Terminal 2 - Vite frontend
   npm run dev
   ```

## Development Workflow

### Branch Naming

Use descriptive branch names:

- `feature/add-new-feature` - For new features
- `fix/bug-description` - For bug fixes
- `docs/update-readme` - For documentation
- `refactor/component-name` - For refactoring

### Commit Messages

Write clear, concise commit messages:

- Use the present tense ("Add feature" not "Added feature")
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
- Keep the first line under 72 characters
- Reference issues when applicable

Examples:

```
Add document upload progress indicator

Fix chat message rendering on mobile

Update README with new installation steps
```

### Code Style

This project uses:

- **TypeScript** for type safety
- **ESLint** for linting
- **Prettier** for code formatting

Before submitting a PR, ensure your code passes all checks:

```bash
npm run check
```

To auto-fix issues:

```bash
npm run fix
```

## Submitting Changes

### Pull Request Process

1. Create a new branch from `main`
2. Make your changes
3. Run all checks locally: `npm run check`
4. Push your branch and create a Pull Request
5. Fill out the PR template completely
6. Wait for review and address any feedback

### What We Look For

- Code follows the existing style and patterns
- Changes are well-tested (if applicable)
- Documentation is updated if needed
- PR description clearly explains the changes
- Commits are clean and well-organized

## Reporting Issues

### Bug Reports

When reporting bugs, please include:

- A clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Your environment (OS, browser, Node.js version)
- Screenshots if applicable

### Feature Requests

When requesting features, please include:

- A clear description of the problem you're trying to solve
- Your proposed solution
- Any alternatives you've considered

## Questions?

If you have questions, feel free to open an issue with the `question` label.

---

Thank you for contributing!
