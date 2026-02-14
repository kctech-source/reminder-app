# Quick Setup Guide

## Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
CRON_SECRET=your-secret-for-cron-endpoint (optional)
```

## Database Setup

1. Go to Supabase Dashboard > SQL Editor
2. Run the SQL from `supabase/migrations/001_initial_schema.sql`
3. This creates:
   - `profiles` table
   - `reminders` table
   - `reminder_logs` table
   - Row Level Security policies
   - Auto-profile creation trigger

## Edge Functions Deployment

### Option 1: Supabase CLI

```bash
supabase functions deploy create-reminder
supabase functions deploy update-reminder
supabase functions deploy delete-reminder
supabase functions deploy get-reminders
supabase functions deploy escalate-reminder
```

### Option 2: Supabase Dashboard

1. Go to Edge Functions
2. Create new function for each
3. Copy code from `supabase/functions/[name]/index.ts`

## Google OAuth Setup

1. Supabase Dashboard > Authentication > Providers
2. Enable Google
3. Add OAuth credentials from Google Cloud Console

## Running Locally

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## Testing

1. Sign up with email/password or Google
2. Create a reminder using natural language or form
3. View reminders on dashboard
4. Click reminder to see details and timeline
5. Edit/delete reminders
6. Test real-time updates (open in two tabs)

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

The app is ready for production!

