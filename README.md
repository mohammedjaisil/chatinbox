# Connect Inbox

A powerful multi-organization social media integration platform with unified inbox management.

## Features

- **Multi-Organization Support**: Manage multiple organizations from a single dashboard
- **Website Management**: Add and manage multiple websites per organization
- **Social Media Integrations**:
  - WhatsApp Business API
  - Instagram Direct Messages
  - Facebook Messenger
  - Live Chat Widget
- **Unified Inbox**: Handle all messages from different platforms in one place
- **Real-time Communication**: Instant message synchronization via Supabase
- **Embeddable Chatbot**: Easy-to-install widget for website live chat
- **Dark/Light Theme**: Built-in theme switcher for user preference

## Tech Stack

- **Frontend**: Next.js 14 + React + TypeScript
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Real-time subscriptions)
- **State Management**: TanStack Query
- **Routing**: Next.js App Router

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (create one at [supabase.com](https://supabase.com))

### Installation

1. Clone the repository:
```bash
git clone <your-repository-url>
cd connect-inbox-main
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project
   - Run the SQL schema from `supabase-schema.sql` in your Supabase SQL Editor
   - Copy your Supabase URL and anon key

4. Create a `.env.local` file based on `.env.example`:
```bash
cp .env.example .env.local
```

5. Add your Supabase credentials to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

6. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
connect-inbox-main/
├── src/
│   ├── components/      # React components
│   ├── pages/          # Page components
│   ├── services/       # API services
│   ├── types/          # TypeScript types
│   ├── lib/            # Utility functions
│   └── hooks/          # Custom React hooks
├── public/             # Static assets & chatbot widget
├── supabase-schema.sql # Database schema
└── docs/              # Documentation
```

## Documentation

- [Supabase Setup Guide](./SUPABASE_SETUP.md)
- [Integration Guide](./INTEGRATION_GUIDE.md) - WhatsApp, Instagram, Facebook setup

## Deployment

Build the production bundle:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

Or deploy to Vercel (recommended for Next.js):
```bash
npx vercel
```

The application can also be deployed to any hosting service that supports Next.js (Netlify, Railway, etc.).

## License

MIT
