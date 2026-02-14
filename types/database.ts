export type TriggerType = 'time' | 'location' | 'device'
export type ReminderStatus = 'pending' | 'triggered' | 'completed'
export type LogAction = 'created' | 'triggered' | 'ignored' | 'escalated'

export interface Profile {
  id: string
  name: string
  created_at: string
}

export interface Reminder {
  id: string
  user_id: string
  title: string
  description: string | null
  trigger_type: TriggerType
  trigger_value: Record<string, any> | null
  scheduled_at: string | null
  priority: number
  escalation_level: number
  status: ReminderStatus
  created_at: string
  updated_at: string
}

export interface ReminderLog {
  id: string
  reminder_id: string
  action: LogAction
  created_at: string
}

export interface CreateReminderInput {
  title: string
  description?: string
  trigger_type: TriggerType
  trigger_value?: Record<string, any>
  scheduled_at?: string
  priority?: number
}

export interface UpdateReminderInput {
  title?: string
  description?: string
  trigger_type?: TriggerType
  trigger_value?: Record<string, any>
  scheduled_at?: string
  priority?: number
  status?: ReminderStatus
}

