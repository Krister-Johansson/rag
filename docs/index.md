---
layout: home

hero:
  name: 'RAG Chat'
  text: 'AI-Powered Document Chat'
  tagline: Upload documents and chat with an AI that retrieves relevant context from your files.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: View on GitHub
      link: https://github.com/Krister-Johansson/rag

features:
  - icon: 📄
    title: Document Upload
    details: Upload PDF, Markdown, and text documents to build your knowledge base.
  - icon: 🤖
    title: AI-Powered Chat
    details: Chat with an AI that understands your documents using RAG technology.
  - icon: ⚡
    title: Real-time Sync
    details: Built on Convex for instant updates and seamless real-time collaboration.
  - icon: 🔍
    title: Smart Retrieval
    details: Vector search finds the most relevant context from your uploaded files.
---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/Krister-Johansson/rag.git
cd rag

# Install dependencies
npm install

# Start development
npx convex dev  # Terminal 1
npm run dev     # Terminal 2
```

Visit [http://localhost:3000](http://localhost:3000) to see the app.
