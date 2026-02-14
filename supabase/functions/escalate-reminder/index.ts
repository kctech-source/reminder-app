import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Escalation threshold in minutes (configurable)
const ESCALATION_THRESHOLD_MINUTES = 30

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const { id } = await req.json()

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Missing reminder id' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get reminder
    const { data: reminder, error: fetchError } = await supabaseClient
      .from('reminders')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !reminder) {
      return new Response(
        JSON.stringify({ error: 'Reminder not found or access denied' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Check if reminder should be escalated
    const now = new Date()
    const scheduledAt = reminder.scheduled_at ? new Date(reminder.scheduled_at) : new Date(reminder.created_at)
    const minutesSinceScheduled = (now.getTime() - scheduledAt.getTime()) / (1000 * 60)

    if (reminder.status === 'pending' && minutesSinceScheduled >= ESCALATION_THRESHOLD_MINUTES) {
      // Escalate reminder
      const newEscalationLevel = reminder.escalation_level + 1

      const { data: updatedReminder, error: updateError } = await supabaseClient
        .from('reminders')
        .update({
          escalation_level: newEscalationLevel,
        })
        .eq('id', id)
        .select()
        .single()

      if (updateError) {
        throw updateError
      }

      // Log escalation
      await supabaseClient.from('reminder_logs').insert({
        reminder_id: id,
        action: 'escalated',
      })

      return new Response(
        JSON.stringify({
          data: updatedReminder,
          escalated: true,
          escalation_level: newEscalationLevel,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    return new Response(
      JSON.stringify({
        data: reminder,
        escalated: false,
        message: 'Reminder does not meet escalation criteria',
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})

