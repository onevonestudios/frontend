# Environment Variables Setup

## Required Environment Variables

Create a `.env.local` file in the root of the frontend directory with the following:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Setup Instructions

1. Copy the environment template:
```bash
cp .env.example .env.local
```

2. Update `NEXT_PUBLIC_API_URL` with your backend API URL (default: http://localhost:3000)

3. The `.env.local` file is already in `.gitignore` and will not be committed.

## Package Management

This project uses **Bun** for package management. Do not use npm or yarn.

- Install dependencies: `bun install`
- Run dev server: `bun run dev`
- Build: `bun run build`

Note: `package-lock.json` should not exist. If it does, delete it and use `bun install` instead.
