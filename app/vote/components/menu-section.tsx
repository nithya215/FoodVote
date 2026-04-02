import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { Menu, Vote } from '../types'

interface MenuSectionProps {
  menu: Menu | null
  loading: boolean
  selectedFood: number | null
  myVote: Vote | null
  voting: boolean
  ratingRequired: boolean
  onFoodSelect: (foodId: number) => void
  onVote: () => void
}

export function MenuSection({
  menu,
  loading,
  selectedFood,
  myVote,
  voting,
  ratingRequired,
  onFoodSelect,
  onVote,
}: MenuSectionProps) {
  return (
    <div className="mb-4 sm:mb-5 md:mb-6">
      <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-3 sm:mb-4">Today's Menu</h2>
      {loading ? (
        <div className="text-center py-6 sm:py-8">
          <p className="text-gray-500 text-sm sm:text-base">Loading menu...</p>
        </div>
      ) : !menu?.menu ? (
        <div className="text-center py-6 sm:py-8 text-gray-500">
          <p className="text-sm sm:text-base">No menu available for today</p>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          <RadioGroup
            value={selectedFood?.toString() || ''}
            onValueChange={(value) => onFoodSelect(parseInt(value))}
            disabled={!menu.voting_open || !!myVote}
          >
            {menu.menu.food_items?.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors gap-2 sm:gap-4"
              >
                <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 flex-1 min-w-0">
                  <RadioGroupItem value={item.id.toString()} id={`food-${item.id}`} className="flex-shrink-0" />
                  <label
                    htmlFor={`food-${item.id}`}
                    className="flex-1 cursor-pointer min-w-0"
                  >
                    <div className="font-medium text-gray-900 text-sm sm:text-base md:text-lg truncate">
                      {item.name}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">
                      {item.portion_quantity} {item.portion_unit} / Person
                    </div>
                  </label>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <div className="text-blue-600 font-medium text-sm sm:text-base md:text-lg">
                    {item.vote_count || 0}
                  </div>
                  <div className="text-xs text-gray-500">votes</div>
                </div>
              </div>
            ))}
          </RadioGroup>

          {!myVote && menu.voting_open && (
            <Button
              onClick={onVote}
              disabled={!selectedFood || voting || ratingRequired}
              className="w-full mt-4 sm:mt-6 bg-blue-600 hover:bg-blue-700 text-sm sm:text-base py-2 sm:py-2.5"
            >
              {voting ? 'Submitting...' : 'Submit Vote'}
            </Button>
          )}

          {myVote && (
            <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 text-xs sm:text-sm">
                ✓ You have already voted for: <strong>{myVote.food_item_name}</strong>
              </p>
            </div>
          )}

          {!menu.voting_open && (
            <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-gray-100 border border-gray-200 rounded-lg">
              <p className="text-gray-600 text-xs sm:text-sm">
                Voting is closed. Voting closes at 1:00 PM.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
