import { Utensils, RefreshCw } from 'lucide-react'

interface VoteHeaderProps {
  onRefresh: () => void
}

export function VoteHeader({ onRefresh }: VoteHeaderProps) {
  return (
    <div className="mb-4 sm:mb-5 md:mb-6 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
        <Utensils className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-blue-600 flex-shrink-0" />
        <h1 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 truncate">Food Voting - Today</h1>
      </div>
      <RefreshCw 
        className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 cursor-pointer hover:text-gray-600 flex-shrink-0" 
        onClick={onRefresh} 
      />
    </div>
  )
}
