# Siteflow Equipements - Frontend

React + TypeScript frontend for the Siteflow Equipements application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```bash
VITE_API_URL=http://localhost:8000
```

3. Start development server:
```bash
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features

- ✅ Authentication with JWT
- ✅ Equipment management
- ✅ Task management
- ✅ Responsive design
- ✅ Dark mode ready
- ⚠️ QR code scanner (Coming soon)
- ⚠️ Photo capture (Coming soon)
- ⚠️ Signature pad (Coming soon)

## Tech Stack

- React 18
- TypeScript
- Vite
- TanStack Query
- React Router v6
- shadcn/ui
- Tailwind CSS
- Axios
- React Hook Form
- Zod

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── equipment/       # Equipment-specific components
│   ├── tasks/           # Task-specific components
│   ├── checklists/      # Checklist components
│   └── layout/          # Layout components
├── pages/               # Page components
├── services/            # API services
├── lib/                 # Utilities and contexts
├── types/               # TypeScript types
├── hooks/               # Custom React hooks
└── styles/              # Global styles
```

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:8000)


