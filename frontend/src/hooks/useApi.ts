import { useQuery } from '@tanstack/react-query'

const API_URL = '/api'

export interface Lead {
  id: number
  name: string
  company: string | null
  phone: string | null
  status: 'New' | 'Contacted' | 'Qualified' | 'Proposal Sent' | 'Won' | 'Lost'
  followUpDate: string | null
  createdAt: string
  updatedAt: string
  lastNote?: string
  lastDiscussionTime?: string
}

export interface Discussion {
  id: number
  leadId: number
  note: string
  followUpDate: string | null
  createdAt: string
}

export function useLeads(status?: string, search?: string) {
  return useQuery<Lead[]>({
    queryKey: ['leads', status, search],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (status) params.append('status', status)
      if (search) params.append('search', search)
      const response = await fetch(`${API_URL}/leads?${params}`)
      if (!response.ok) throw new Error('Failed to fetch leads')
      return response.json()
    },
  })
}

export function useDiscussions(leadId: number) {
  return useQuery<Discussion[]>({
    queryKey: ['discussions', leadId],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/discussions/lead/${leadId}`)
      if (!response.ok) throw new Error('Failed to fetch discussions')
      return response.json()
    },
    enabled: !!leadId,
  })
}

export async function createLead(data: { name: string; company?: string; phone?: string; status?: string }) {
  const response = await fetch(`${API_URL}/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Failed to create lead')
  return response.json()
}

export async function updateLead(id: number, data: Partial<Lead>) {
  const response = await fetch(`${API_URL}/leads/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Failed to update lead')
  return response.json()
}

export async function deleteLead(id: number) {
  const response = await fetch(`${API_URL}/leads/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Failed to delete lead')
  return response.json()
}

export async function createDiscussion(data: {
  leadId: number
  note: string
  followUpDate?: string | null
}) {
  const response = await fetch(`${API_URL}/discussions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Failed to create discussion')
  return response.json()
}

export async function updateDiscussion(id: number, data: { note?: string; followUpDate?: string | null }) {
  const response = await fetch(`${API_URL}/discussions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Failed to update discussion')
  return response.json()
}

export async function deleteDiscussion(id: number) {
  const response = await fetch(`${API_URL}/discussions/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Failed to delete discussion')
  return response.json()
}
