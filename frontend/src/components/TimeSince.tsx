import { formatDistanceToNow } from '../utils/date'

interface TimeSinceProps {
  date: string | null
}

export function TimeSince({ date }: TimeSinceProps) {
  if (!date) return <span className="text-gray-500">Never</span>
  return <span className="text-gray-600">{formatDistanceToNow(date)}</span>
}
