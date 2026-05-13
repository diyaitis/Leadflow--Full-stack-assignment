import { useState } from 'react'
import { Lead, deleteLead } from '../hooks/useApi'
import { StatusBadge } from './StatusBadge'
import { TimeSince } from './TimeSince'
import { isOverdue, isToday } from '../utils/date'
import { Trash2, Phone, Building2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { ConfirmDialog } from './ConfirmDialog'

interface LeadListProps {
  leads: Lead[]
  isLoading: boolean
  onLeadClick: (lead: Lead) => void
  selectedLead?: Lead
  onLeadDeleted?: () => void
}

export function LeadList({ leads, isLoading, onLeadClick, selectedLead, onLeadDeleted }: LeadListProps) {
  const [leadToDelete, setLeadToDelete] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const queryClient = useQueryClient()

  const handleDeleteLead = async (leadId: number) => {
    setIsDeleting(true)
    try {
      await deleteLead(leadId)
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      onLeadDeleted?.()
      setLeadToDelete(null)
    } catch (error) {
      console.error('Failed to delete lead:', error)
      alert('Failed to delete lead')
    } finally {
      setIsDeleting(false)
    }
  }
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
      className={`p-4 border rounded-lg cursor-pointer transition-all group hover:shadow-md ${
        selectedLead?.id === lead.id
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-gray-300'
      } ${isOverdue ? 'bg-red-50 border-red-200' : ''}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{lead.name}</h3>
          <div className="flex gap-3 mt-1 text-sm text-gray-600">
            {lead.company && (
              <div className="flex items-center gap-1">
                <Building2 size={14} />
                {lead.company}
              </div>
            )}
            {lead.phone && (
              <div className="flex items-center gap-1">
                <Phone size={14} />
                {lead.phone}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={lead.status} />
          <button
            onClick={(e) => {
              e.stopPropagation()
              setLeadToDelete(lead.id)
            }}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
            title="Delete lead"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <p className="text-sm text-gray-700 truncate">{lead.lastNote || 'No discussions yet'}</p>
      <div className="flex justify-between items-center mt-2">
        <TimeSince date={lead.lastDiscussionTime} />
        <div className="flex gap-2">
          {isOverdue && <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded">OVERDUE</span>}
          {isToday && <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">TODAY</span>}
        </div>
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

      <ConfirmDialog
        isOpen={leadToDelete !== null}
        title="Delete Lead"
        message={`Are you sure you want to delete this lead? All discussions will be deleted as well. This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous
        isLoading={isDeleting}
        onConfirm={() => leadToDelete !== null && handleDeleteLead(leadToDelete)}
        onCancel={() => setLeadToDelete(null)}
      />
    </div>
  )
}
