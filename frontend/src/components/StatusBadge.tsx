interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colors: Record<string, string> = {
    New: 'bg-blue-100 text-blue-700',
    Contacted: 'bg-purple-100 text-purple-700',
    Qualified: 'bg-green-100 text-green-700',
    'Proposal Sent': 'bg-orange-100 text-orange-700',
    Won: 'bg-emerald-100 text-emerald-700',
    Lost: 'bg-red-100 text-red-700',
  }

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  )
}
