'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Reminder, ReminderLog } from '@/types/database'
import { format } from 'date-fns'
import { ArrowLeft, Clock, Bell, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function ReminderDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [reminder, setReminder] = useState<Reminder | null>(null)
  const [logs, setLogs] = useState<ReminderLog[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (params.id) {
      loadReminder()
      loadLogs()
      setupRealtime()
    }
  }, [params.id])

  const loadReminder = async () => {
    try {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error
      setReminder(data)
    } catch (err: any) {
      console.error('Error loading reminder:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('reminder_logs')
        .select('*')
        .eq('reminder_id', params.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setLogs(data || [])
    } catch (err: any) {
      console.error('Error loading logs:', err)
    }
  }

  const setupRealtime = () => {
    const channel = supabase
      .channel(`reminder-${params.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reminder_logs',
          filter: `reminder_id=eq.${params.id}`,
        },
        () => {
          loadLogs()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'reminders',
          filter: `id=eq.${params.id}`,
        },
        () => {
          loadReminder()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'triggered':
        return <Bell className="w-6 h-6 text-blue-600" />
      default:
        return <Clock className="w-6 h-6 text-gray-400" />
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <Clock className="w-4 h-4 text-blue-600" />
      case 'triggered':
        return <Bell className="w-4 h-4 text-green-600" />
      case 'escalated':
        return <AlertCircle className="w-4 h-4 text-orange-600" />
      case 'ignored':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3:
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 2:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 1:
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!reminder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Reminder not found</p>
          <Link
            href="/dashboard"
            className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">
            <Link
              href="/dashboard"
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Reminder Details</h1>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {reminder.title}
              </h2>
              {reminder.description && (
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {reminder.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(reminder.status)}
              {reminder.escalation_level > 0 && (
                <span className="flex items-center gap-1 text-sm bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 px-3 py-1 rounded">
                  <AlertCircle className="w-4 h-4" />
                  Escalation Level {reminder.escalation_level}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Status</p>
              <p className="font-medium text-gray-900 dark:text-white capitalize">
                {reminder.status}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Priority</p>
              <span className={`inline-block text-xs font-medium px-2 py-1 rounded ${getPriorityColor(reminder.priority)}`}>
                {reminder.priority}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Trigger Type</p>
              <p className="font-medium text-gray-900 dark:text-white capitalize">
                {reminder.trigger_type}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Escalation Level</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {reminder.escalation_level}
              </p>
            </div>
          </div>

          {reminder.scheduled_at && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Scheduled At</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {format(new Date(reminder.scheduled_at), 'PPp')}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400 mb-1">Created</p>
              <p className="text-gray-900 dark:text-white">
                {format(new Date(reminder.created_at), 'PPp')}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 mb-1">Last Updated</p>
              <p className="text-gray-900 dark:text-white">
                {format(new Date(reminder.updated_at), 'PPp')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Activity Timeline
          </h3>

          {logs.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400">No activity logs yet.</p>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
                >
                  <div className="mt-1">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white capitalize">
                      {log.action}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(log.created_at), 'PPp')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

