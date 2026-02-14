import { createClient } from '@/lib/supabase/client'
import { CreateReminderInput, UpdateReminderInput, Reminder } from '@/types/database'

const supabase = createClient()

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  return {
    Authorization: `Bearer ${session?.access_token}`,
    apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    'Content-Type': 'application/json',
  }
}



// Mock data store with LocalStorage persistence
const STORAGE_KEY = 'remindrift_mock_data';

const getMockReminders = (): Reminder[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  // Initial default data
  const defaults: Reminder[] = [
    {
      id: '1',
      user_id: 'mock-user-id',
      title: 'Welcome to Remindrift Prototype!',
      description: 'This reminder is saved in your browser.',
      trigger_type: 'time',
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      priority: 1,
      status: 'pending',
      escalation_level: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  return defaults;
};

const saveMockReminders = (reminders: Reminder[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
};

const isMock = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

export async function createReminder(input: CreateReminderInput): Promise<Reminder> {
  if (isMock) {
    const mockReminders = getMockReminders();
    const newReminder: Reminder = {
      id: Math.random().toString(36).substring(7),
      user_id: 'mock-user-id',
      title: input.title,
      description: input.description,
      trigger_type: input.trigger_type,
      scheduled_at: input.scheduled_at,
      priority: input.priority,
      status: 'pending',
      escalation_level: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    saveMockReminders([newReminder, ...mockReminders]);
    return newReminder;
  }

  const headers = await getAuthHeaders()
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/create-reminder`, {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create reminder')
  }

  const { data } = await response.json()
  return data
}

export async function updateReminder(id: string, input: UpdateReminderInput): Promise<Reminder> {
  if (isMock) {
    const mockReminders = getMockReminders();
    const index = mockReminders.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Reminder not found');

    const updatedReminder = {
      ...mockReminders[index],
      ...input,
      updated_at: new Date().toISOString()
    };
    mockReminders[index] = updatedReminder;
    saveMockReminders(mockReminders);
    return updatedReminder;
  }

  const headers = await getAuthHeaders()
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/update-reminder`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ id, ...input }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to update reminder')
  }

  const { data } = await response.json()
  return data
}

export async function deleteReminder(id: string): Promise<void> {
  if (isMock) {
    const mockReminders = getMockReminders();
    const filtered = mockReminders.filter(r => r.id !== id);
    saveMockReminders(filtered);
    return;
  }

  const headers = await getAuthHeaders()
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/delete-reminder`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ id }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete reminder')
  }
}

export async function getReminders(status?: string): Promise<Reminder[]> {
  if (isMock) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    const mockReminders = getMockReminders();
    if (status) {
      return mockReminders.filter(r => r.status === status);
    }
    return [...mockReminders];
  }

  const headers = await getAuthHeaders()
  const url = new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/get-reminders`)
  if (status) {
    url.searchParams.append('status', status)
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch reminders')
  }

  const { data } = await response.json()
  return data
}

export async function escalateReminder(id: string) {
  if (isMock) {
    const mockReminders = getMockReminders();
    const index = mockReminders.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Reminder not found');

    mockReminders[index].escalation_level += 1;
    saveMockReminders(mockReminders);
    return { success: true };
  }

  const headers = await getAuthHeaders()
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/escalate-reminder`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ id }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to escalate reminder')
  }

  return await response.json()
}


