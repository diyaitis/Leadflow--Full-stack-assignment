import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Lead, updateLead, createDiscussion, useDiscussions, deleteDiscussion } from '../hooks/useApi'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../utils/date'
import { X, Trash2 } from 'lucide-react'
import { ConfirmDialog } from './ConfirmDialog'

interface TimelineDialogProps {
  lead: Lead | null
  onClose: () => void
}

export function TimelineDialog({ lead, onClose }: TimelineDialogProps) {
  if (!lead) return null

  const { data: discussions, isLoading: discussionsLoading } = useDiscussions(lead.id)
  const [newNote, setNewNote] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>(lead.status)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [discussionToDelete, setDiscussionToDelete] = useState<number | null>(null)
  const [isDeletingDiscussion, setIsDeletingDiscussion] = useState(false)

  const queryClient = useQueryClient()

  const statuses = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost']

  const handleAddDiscussion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.trim()) return

    setIsSubmitting(true)
    try {
      await createDiscussion({
        leadId: lead.id,
        note: newNote,
        followUpDate: followUpDate || null,
      })
      setNewNote('')
      setFollowUpDate('')
      queryClient.invalidateQueries({ queryKey: ['discussions', lead.id] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    } catch (error) {
      console.error('Failed to add discussion:', error)
      alert('Failed to add discussion')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    setSelectedStatus(newStatus)
    try {
      await updateLead(lead.id, { status: newStatus as any })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    } catch (error) {
      console.error('Failed to update status:', error)
      alert('Failed to update status')
      setSelectedStatus(lead.status)
    }
  }

  const handleDeleteDiscussion = async (discussionId: number) => {
    setIsDeletingDiscussion(true)
    try {
      await deleteDiscussion(discussionId)
      queryClient.invalidateQueries({ queryKey: ['discussions', lead.id] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      setDiscussionToDelete(null)
    } catch (error) {
      console.error('Failed to delete discussion:', error)
      alert('Failed to delete discussion')
    } finally {
      setIsDeletingDiscussion(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{lead.name}</h2>
            <p className="text-gray-600">{lead.company || 'No company'}</p>
            {lead.phone && <p className="text-gray-600">{lead.phone}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X size={24} />
          </button>
        </div>

        {/* Status and Info */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                {statuses.map(status => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`px-3 py-1 text-sm rounded-full transition-all ${
                      selectedStatus === status
                        ? 'ring-2 ring-blue-500 ring-offset-2'
                        : 'hover:opacity-75'
                    }`}
                  >
                    <StatusBadge status={status} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="overflow-y-auto flex-1 p-6">
          {discussionsLoading ? (
            <div className="text-center text-gray-500">Loading discussions...</div>
          ) : discussions && discussions.length > 0 ? (
            <div className="space-y-4">
              {discussions.map((discussion, index) => (
                <div key={discussion.id} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    {index < discussions.length - 1 && (
                      <div className="w-0.5 h-12 bg-gray-300 my-2"></div>
                    )}
                  </div>
                  <div className="pb-4 flex-1">
                    <div className="flex justify-between items-start">
                      <p className="text-sm text-gray-500">{formatDate(discussion.createdAt)}</p>
                      <button
                        onClick={() => setDiscussionToDelete(discussion.id)}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete discussion"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-gray-900 mt-1">{discussion.note}</p>
                    {discussion.followUpDate && (
                      <p className="text-xs text-purple-600 mt-2">
                        Follow-up: {formatDate(discussion.followUpDate)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No discussions yet
            </div>
          )}
        </div>

        {/* Add Discussion Form */}
        <form onSubmit={handleAddDiscussion} className="p-6 border-t border-gray-200 bg-white">
          <textarea
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            placeholder="Add a new discussion note..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          <div className="mt-3">
            <label className="block text-sm text-gray-700 mb-1">Follow-up Date & Time (Optional)</label>
            <input
              type="datetime-local"
              value={followUpDate}
              onChange={e => setFollowUpDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !newNote.trim()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Adding...' : 'Add Discussion'}
            </button>
          </div>
        </form>

        <ConfirmDialog
          isOpen={discussionToDelete !== null}
          title="Delete Discussion"
          message="Are you sure you want to delete this discussion? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          isDangerous
          isLoading={isDeletingDiscussion}
          onConfirm={() => discussionToDelete !== null && handleDeleteDiscussion(discussionToDelete)}
          onCancel={() => setDiscussionToDelete(null)}
        />
      </div>
    </div>
  )
}
