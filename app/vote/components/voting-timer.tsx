import { Clock } from 'lucide-react'

interface VotingTimerProps {
  timeRemaining: string
  votingOpen: boolean
}

export function VotingTimer({ timeRemaining, votingOpen }: VotingTimerProps) {
  if (!votingOpen) return null

  return (
    <div className="flex justify-end mb-4 sm:mb-5 md:mb-6 pr-0 sm:pr-4 md:pr-8">
      <div className="inline-flex items-center space-x-1.5 sm:space-x-2 bg-blue-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full">
        <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
        <span className="font-medium text-xs sm:text-sm md:text-base">Closes in {timeRemaining}</span>
      </div>
    </div>
  )
}
