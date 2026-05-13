import { useState, useMemo } from 'react'
import { useLeads, Lead } from './hooks/useApi'
import { LeadList } from './components/LeadList'
import { TimelineDialog } from './components/TimelineDialog'
import { AddLeadDialog } from './components/AddLeadDialog'
import { Plus, Search, BarChart3 } from 'lucide-react'
import { useToast, ToastContainer } from './components/Toast'

function App() {
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { toasts, addToast, removeToast } = useToast()

  const { data: allLeads = [], isLoading, refetch } = useLeads(selectedStatus, searchQuery)

  const statuses = ['All', 'New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost']

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead)
  }

  const handleCloseTimeline = () => {
    setSelectedLead(null)
    refetch()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">LeadFlow</h1>
            <button
              onClick={() => setIsAddDialogOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus size={20} />
              Add Lead
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search leads by name or company..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filters */}
          <div className="flex flex-wrap gap-2">
            {statuses.map(status => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status === 'All' ? '' : status)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  (status === 'All' && selectedStatus === '') || selectedStatus === status
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Leads</p>
              <p className="text-2xl font-bold text-blue-600">{allLeads.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Won</p>
              <p className="text-2xl font-bold text-green-600">{allLeads.filter(l => l.status === 'Won').length}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Qualified</p>
              <p className="text-2xl font-bold text-purple-600">{allLeads.filter(l => l.status === 'Qualified').length}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Overdue Follow-ups</p>
              <p className="text-2xl font-bold text-red-600">{allLeads.filter(l => l.followUpDate && new Date(l.followUpDate) < new Date()).length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <LeadList
          leads={allLeads}
          isLoading={isLoading}
          onLeadClick={handleLeadClick}
          selectedLead={selectedLead}
          onLeadDeleted={() => {
            addToast('Lead deleted successfully', 'success')
            setSelectedLead(null)
          }}
        />
      </div>

      {/* Dialogs */}
      <TimelineDialog
        lead={selectedLead}
        onClose={handleCloseTimeline}
      />
      <AddLeadDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onLeadAdded={() => addToast('Lead added successfully', 'success')}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  )
}

export default App
