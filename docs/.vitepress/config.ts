import { defineConfig } from "vitepress";

export default defineConfig({
  title: "RAG Chat",
  description: "A RAG-powered chat application built with React and Convex",

  base: "/rag/",

  ignoreDeadLinks: [/^http:\/\/localhost/],

  head: [["link", { rel: "icon", href: "/rag/favicon.ico" }]],

  themeConfig: {
    logo: "/logo192.png",

    nav: [
      { text: "Home", link: "/" },
      { text: "Guide", link: "/guide/getting-started" },
      { text: "GitHub", link: "https://github.com/Krister-Johansson/rag" },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "What is RAG Chat?", link: "/guide/introduction" },
          { text: "Getting Started", link: "/guide/getting-started" },
        ],
      },
      {
        text: "Architecture",
        items: [
          { text: "Overview", link: "/architecture/overview" },
          { text: "Convex Backend", link: "/architecture/convex" },
          { text: "AI Agent", link: "/architecture/agent" },
        ],
      },
      {
        text: "Development",
        items: [
          { text: "Project Structure", link: "/development/structure" },
          { text: "Contributing", link: "/development/contributing" },
        ],
      },
    ],

    socialLinks: [
      { icon: "github", link: "https://github.com/Krister-Johansson/rag" },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2024-present Krister Johansson",
    },

    search: {
      provider: "local",
    },
  },
});
