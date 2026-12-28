# Hemo Website

Landing page and documentation site for [Hemo](https://github.com/yannouuuu/Hemo), built with:

- **[SolidJS](https://solidjs.com)** — reactive UI framework
- **[Bun](https://bun.sh)** — runtime & package manager
- **[GSAP](https://gsap.com)** — animations & scroll triggers
- **[LocomotiveScroll](https://locomotive.ca/locomotive-scroll)** — smooth scrolling
- **Design** — Figma frames « Hemo · Landing / Desktop » & « Hemo · Docs / Desktop »

## Development

```sh
bun install
bun run dev      # http://localhost:5173
bun run build    # production build → dist/
bun run preview  # preview production build
```

## Structure

```
website/
├── public/assets/          # SVG icons, diagrams, brand assets (from Figma)
├── src/
│   ├── components/
│   │   ├── HemoLogo.tsx    # Brand logo (default & gradient variants)
│   │   ├── Nav.tsx         # Top navigation
│   │   ├── Footer.tsx      # Site footer
│   │   ├── landing/        # Landing page sections
│   │   │   ├── Hero.tsx    #   Hero with isometric module diagram
│   │   │   ├── Modules.tsx #   Module cards (hemo-core, scodoc, moodle)
│   │   │   ├── Integration.tsx  # Multi-language code tabs
│   │   │   └── Modularity.tsx   # 5-step service guide
│   │   └── docs/           # Documentation layout (Fumadocs-style)
│   │       ├── DocsSidebar.tsx  #   Navigation sidebar with search
│   │       ├── DocsArticle.tsx  #   Article content with code blocks
│   │       └── DocsTOC.tsx      #   « On this page » table of contents
│   ├── pages/
│   │   ├── Landing.tsx     # /  (with LocomotiveScroll + GSAP)
│   │   └── Docs.tsx        # /docs
│   ├── styles/
│   │   ├── global.css      # Design tokens, reset, LocomotiveScroll
│   │   ├── components.css  # Nav, Footer
│   │   ├── landing.css     # Landing page sections
│   │   └── docs.css        # Docs layout
│   ├── App.tsx
│   └── index.tsx           # Entry point with router
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Design Tokens

| Token | Value | Usage |
|---|---|---|
| `--color-fg` | `#141414` | Primary text |
| `--color-fg-secondary` | `#515151` | Secondary text |
| `--color-border` | `#e5e5e5` | Borders |
| `--color-accent` | `#c40e30` | Accent red (README gradient) |
| `--color-code-bg` | `#181818` | Code blocks |
| `--font-sans` | Geist / Inter | UI text |
| `--font-mono` | Geist Mono | Code, package names |
| `--page-padding` | `104px` | Page gutters (desktop) |
| `--nav-height` | `82px` | Top navigation |
