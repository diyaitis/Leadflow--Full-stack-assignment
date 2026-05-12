import { useState } from 'react'
import { Lead } from '../hooks/useApi'
import { StatusBadge } from './StatusBadge'
import { TimeSince } from './TimeSince'
import { isOverdue, isToday } from '../utils/date'

interface LeadListProps {
  leads: Lead[]
  isLoading: boolean
  onLeadClick: (lead: Lead) => void
  selectedLead?: Lead
}

export function LeadList({ leads, isLoading, onLeadClick, selectedLead }: LeadListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading leads...</div>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500 text-center">
          <p className="text-lg">No leads found</p>
          <p className="text-sm mt-2">Click "Add Lead" to get started</p>
        </div>
      </div>
    )
  }

  // Separate today's follow-ups from others
  const todaysFollowUps = leads.filter(lead => lead.followUpDate && isToday(lead.followUpDate))
  const overdueFollowUps = leads.filter(lead => lead.followUpDate && isOverdue(lead.followUpDate) && !isToday(lead.followUpDate))
  const otherLeads = leads.filter(lead => !lead.followUpDate || (!isToday(lead.followUpDate) && !isOverdue(lead.followUpDate)))

  const renderLeadItem = (lead: Lead, isToday: boolean = false, isOverdue: boolean = false) => (
    <div
      key={lead.id}
      onClick={() => onLeadClick(lead)}
      className={`p-4 border rounded-lg cursor-pointer transition-all ${
        selectedLead?.id === lead.id
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-gray-300'
      } ${isOverdue ? 'bg-red-50 border-red-200' : ''}`}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-gray-900">{lead.name}</h3>
        <StatusBadge status={lead.status} />
      </div>
      {lead.company && <p className="text-sm text-gray-600">{lead.company}</p>}
      <p className="text-sm text-gray-700 mt-2 truncate">{lead.lastNote || 'No discussions yet'}</p>
      <div className="flex justify-between items-center mt-2">
        <TimeSince date={lead.lastDiscussionTime} />
        {isOverdue && <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded">OVERDUE</span>}
        {isToday && <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">TODAY</span>}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {overdueFollowUps.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-red-700 mb-2 flex items-center">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2"></span>
            OVERDUE FOLLOW-UPS ({overdueFollowUps.length})
          </h3>
          <div className="space-y-3">
            {overdueFollowUps.map(lead => renderLeadItem(lead, false, true))}
          </div>
        </div>
      )}

      {todaysFollowUps.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-blue-700 mb-2 flex items-center">
            <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
            TODAY'S FOLLOW-UPS ({todaysFollowUps.length})
          </h3>
          <div className="space-y-3">
            {todaysFollowUps.map(lead => renderLeadItem(lead, true))}
          </div>
        </div>
      )}

      {otherLeads.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">ALL LEADS ({otherLeads.length})</h3>
          <div className="space-y-3">
            {otherLeads.map(lead => renderLeadItem(lead))}
          </div>
        </div>
      )}
    </div>
  )
}
