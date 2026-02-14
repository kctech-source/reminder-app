import { CreateReminderInput, TriggerType } from '@/types/database'

/**
 * Natural language reminder parser
 * This is a basic rule-based parser. Can be extended with AI later.
 */
export class ReminderParser {
  /**
   * Parse natural language input into structured reminder data
   * @param input Natural language string like "Remind me tomorrow at 3pm to submit assignment"
   * @returns Structured reminder input or null if parsing fails
   */
  static parse(input: string): CreateReminderInput | null {
    const normalized = input.toLowerCase().trim()

    // Extract title (usually after "to" or "about")
    let title = ''
    const toMatch = normalized.match(/(?:to|about)\s+(.+?)(?:\s+(?:at|on|tomorrow|today|next))|(.+)$/i)
    if (toMatch) {
      title = (toMatch[1] || toMatch[2] || '').trim()
    } else {
      // Fallback: extract everything after "remind me"
      const remindMatch = normalized.match(/remind\s+me\s+(.+)/i)
      if (remindMatch) {
        title = remindMatch[1].trim()
      } else {
        title = input
      }
    }

    if (!title) {
      return null
    }

    // Extract time
    let scheduledAt: Date | null = null
    const now = new Date()

    // Time patterns
    const timePatterns = [
      { pattern: /(\d{1,2}):(\d{2})\s*(am|pm)?/i, handler: (match: RegExpMatchArray) => {
        let hours = parseInt(match[1])
        const minutes = parseInt(match[2])
        const ampm = match[3]?.toLowerCase()

        if (ampm === 'pm' && hours !== 12) hours += 12
        if (ampm === 'am' && hours === 12) hours = 0

        const date = new Date(now)
        date.setHours(hours, minutes, 0, 0)
        if (date < now) {
          date.setDate(date.getDate() + 1)
        }
        return date
      }},
      { pattern: /(\d{1,2})\s*(am|pm)/i, handler: (match: RegExpMatchArray) => {
        let hours = parseInt(match[1])
        const ampm = match[2]?.toLowerCase()

        if (ampm === 'pm' && hours !== 12) hours += 12
        if (ampm === 'am' && hours === 12) hours = 0

        const date = new Date(now)
        date.setHours(hours, 0, 0, 0)
        if (date < now) {
          date.setDate(date.getDate() + 1)
        }
        return date
      }},
    ]

    for (const { pattern, handler } of timePatterns) {
      const match = normalized.match(pattern)
      if (match) {
        scheduledAt = handler(match)
        break
      }
    }

    // Date patterns
    if (!scheduledAt) {
      if (normalized.includes('tomorrow')) {
        scheduledAt = new Date(now)
        scheduledAt.setDate(scheduledAt.getDate() + 1)
        scheduledAt.setHours(9, 0, 0, 0) // Default to 9 AM
      } else if (normalized.includes('today')) {
        scheduledAt = new Date(now)
        scheduledAt.setHours(17, 0, 0, 0) // Default to 5 PM
      } else if (normalized.includes('next week')) {
        scheduledAt = new Date(now)
        scheduledAt.setDate(scheduledAt.getDate() + 7)
        scheduledAt.setHours(9, 0, 0, 0)
      }
    }

    // Extract priority keywords
    let priority = 2 // Default
    if (normalized.includes('urgent') || normalized.includes('important') || normalized.includes('asap')) {
      priority = 3
    } else if (normalized.includes('low') || normalized.includes('later')) {
      priority = 1
    }

    // Determine trigger type
    let triggerType: TriggerType = 'time'
    if (normalized.includes('location') || normalized.includes('when i arrive') || normalized.includes('when i reach')) {
      triggerType = 'location'
    } else if (normalized.includes('device') || normalized.includes('when i open')) {
      triggerType = 'device'
    }

    return {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      description: null,
      trigger_type: triggerType,
      scheduled_at: scheduledAt ? scheduledAt.toISOString() : undefined,
      priority,
      trigger_value: scheduledAt ? { time: scheduledAt.toISOString() } : null,
    }
  }

  /**
   * Check if input can be parsed
   */
  static canParse(input: string): boolean {
    const normalized = input.toLowerCase().trim()
    return normalized.includes('remind') || normalized.length > 5
  }
}

