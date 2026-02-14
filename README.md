# Remindrift - Cross-Device Reminder System

A powerful, cross-device, context-aware reminder system built with Next.js, TypeScript, and Supabase.

## Features

- 🔐 **Authentication**: Email/password and Google OAuth
- 📝 **Reminders**: Create, update, delete reminders with multiple trigger types
- 🤖 **Natural Language Parsing**: Parse reminders from natural language input
- ⚡ **Real-time Sync**: Instant updates across devices using Supabase Realtime
- 📊 **Escalation Engine**: Automatic escalation for ignored reminders
- 📱 **Responsive Design**: Mobile-first, modern UI with Tailwind CSS
- 🔒 **Row Level Security**: Secure data access with Supabase RLS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, Edge Functions)
- **State Management**: React Hooks + Supabase Client

## Prerequisites

- Node.js 18+ and npm/yarn
- Supabase account (free tier works)
- Git

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd cross-device-reminder-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration file:
   - Copy the contents of `supabase/migrations/001_initial_schema.sql`
   - Paste and execute in the Supabase SQL Editor

3. Enable Google OAuth (optional):
   - Go to **Authentication** > **Providers**
   - Enable Google provider
   - Add your OAuth credentials

4. Get your Supabase credentials:
   - Go to **Settings** > **API**
   - Copy your **Project URL** and **anon/public key**

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Deploy Edge Functions

Deploy the Supabase Edge Functions:

```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Deploy all functions
supabase functions deploy create-reminder
supabase functions deploy update-reminder
supabase functions deploy delete-reminder
supabase functions deploy get-reminders
supabase functions deploy escalate-reminder
```

Alternatively, you can deploy via the Supabase Dashboard:
1. Go to **Edge Functions** in your Supabase dashboard
2. Create new functions and paste the code from `supabase/functions/[function-name]/index.ts`

### 6. Set Up Escalation Cron Job (Optional)

For automatic escalation, set up a cron job that calls the `escalate-reminder` function periodically. You can use:

- **Supabase Cron Jobs** (if available)
- **External cron service** (e.g., cron-job.org)
- **Vercel Cron** (if deploying to Vercel)

Example cron endpoint (create `app/api/cron/escalate/route.ts`):

```typescript
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = await createClient()
  // Fetch pending reminders and escalate if needed
  // Implementation details...
}
```

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
.
├── app/
│   ├── auth/              # Authentication page
│   ├── dashboard/         # Main dashboard with reminders
│   ├── reminders/[id]/  # Reminder details page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page (redirects)
├── components/            # React components
├── lib/
│   ├── supabase/          # Supabase client setup
│   ├── api.ts             # API wrapper functions
│   ├── reminder-parser.ts # Natural language parser
│   └── utils.ts           # Utility functions
├── supabase/
│   ├── functions/         # Edge Functions
│   │   ├── create-reminder/
│   │   ├── update-reminder/
│   │   ├── delete-reminder/
│   │   ├── get-reminders/
│   │   └── escalate-reminder/
│   └── migrations/        # Database migrations
├── types/                 # TypeScript type definitions
└── README.md
```

## Database Schema

### Tables

- **profiles**: User profiles linked to auth.users
- **reminders**: Reminder records with trigger types and scheduling
- **reminder_logs**: Activity logs for reminders

### Row Level Security (RLS)

All tables have RLS enabled. Users can only access their own data.

## API Endpoints (Edge Functions)

- `POST /functions/v1/create-reminder` - Create a new reminder
- `POST /functions/v1/update-reminder` - Update an existing reminder
- `POST /functions/v1/delete-reminder` - Delete a reminder
- `GET /functions/v1/get-reminders` - Get user's reminders
- `POST /functions/v1/escalate-reminder` - Escalate a reminder

## Natural Language Parsing

The app includes a basic rule-based parser that can extract:
- Title from phrases like "Remind me to..."
- Time from patterns like "tomorrow at 3pm", "today at 5pm"
- Priority from keywords like "urgent", "important", "low"
- Trigger type from context

Example inputs:
- "Remind me tomorrow at 3pm to submit assignment"
- "Remind me today at 5pm about the meeting"
- "Urgent: Call John at 2pm"

The parser can be extended with AI services (OpenAI, etc.) for better accuracy.

## Escalation Engine

Reminders are automatically escalated if:
- Status is "pending"
- More than 30 minutes have passed since scheduled time
- Escalation level is incremented
- Log entry is created

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Self-hosted

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Troubleshooting

### Authentication Issues

- Ensure Supabase URL and keys are correct in `.env.local`
- Check that Google OAuth is properly configured in Supabase dashboard
- Verify redirect URLs match your domain

### Real-time Not Working

- Ensure Realtime is enabled in Supabase dashboard
- Check that tables have Realtime enabled
- Verify WebSocket connections are not blocked

### Edge Functions Not Working

- Verify functions are deployed correctly
- Check function logs in Supabase dashboard
- Ensure CORS headers are set correctly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your hackathon or personal projects!

## Support

For issues or questions, please open an issue on GitHub.

---

Built with ❤️ for hackathons and productivity enthusiasts.

