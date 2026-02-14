import { createClient } from '@/lib/supabase/server'

/**
 * Cron endpoint for automatic reminder escalation
 * Call this endpoint periodically (e.g., every 15 minutes) to check and escalate reminders
 * 
 * Usage:
 * - Set up a cron job (Vercel Cron, cron-job.org, etc.) to call this endpoint
 * - Protect with a secret: ?secret=your_cron_secret
 */
export async function GET(request: Request) {
  try {
    // Verify cron secret (optional but recommended)
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get('secret')
    
    if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
      return new Response('Unauthorized', { status: 401 })
    }

    const supabase = await createClient()
    
    // Get all pending reminders that might need escalation
    const { data: reminders, error } = await supabase
      .from('reminders')
      .select('id, scheduled_at, created_at, status, escalation_level')
      .eq('status', 'pending')
      .not('scheduled_at', 'is', null)

    if (error) {
      throw error
    }

    if (!reminders || reminders.length === 0) {
      return Response.json({ message: 'No reminders to check', count: 0 })
    }

    const now = new Date()
    const ESCALATION_THRESHOLD_MINUTES = 30
    let escalatedCount = 0

    // Check each reminder and escalate if needed
    for (const reminder of reminders) {
      const scheduledAt = reminder.scheduled_at 
        ? new Date(reminder.scheduled_at) 
        : new Date(reminder.created_at)
      
      const minutesSinceScheduled = (now.getTime() - scheduledAt.getTime()) / (1000 * 60)

      if (minutesSinceScheduled >= ESCALATION_THRESHOLD_MINUTES) {
        try {
          // Get user session for this reminder
          const { data: reminderData } = await supabase
            .from('reminders')
            .select('user_id')
            .eq('id', reminder.id)
            .single()

          if (reminderData) {
            // Note: This is a simplified version. In production, you might want to
            // directly update the database or use a service account
            await supabase
              .from('reminders')
              .update({
                escalation_level: reminder.escalation_level + 1,
              })
              .eq('id', reminder.id)

            await supabase.from('reminder_logs').insert({
              reminder_id: reminder.id,
              action: 'escalated',
            })

            escalatedCount++
          }
        } catch (err) {
          console.error(`Error escalating reminder ${reminder.id}:`, err)
        }
      }
    }

    return Response.json({
      message: 'Escalation check completed',
      checked: reminders.length,
      escalated: escalatedCount,
    })
  } catch (error: any) {
    console.error('Cron escalation error:', error)
    return Response.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

