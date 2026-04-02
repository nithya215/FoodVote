import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Star } from 'lucide-react'
import { STAR_RATINGS } from '../data'
import type { PreviousMenu } from '../types'

interface RatingSectionProps {
  rating: number
  review: string
  submittingRating: boolean
  previousMenu: PreviousMenu | null
  onRatingChange: (rating: number) => void
  onReviewChange: (review: string) => void
  onSubmit: () => void
}

export function RatingSection({
  rating,
  review,
  submittingRating,
  previousMenu,
  onRatingChange,
  onReviewChange,
  onSubmit,
}: RatingSectionProps) {
  return (
    <Card className="mb-4 sm:mb-5 md:mb-6 bg-gray-50 border-gray-200">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg md:text-xl text-gray-900">Rate Yesterday's Meal</CardTitle>
        <CardDescription className="text-xs sm:text-sm text-gray-600 mt-1 sm:mt-2">
          Your feedback helps us improve. Please rate before voting.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
        <div>
          <Label className="text-xs sm:text-sm font-medium text-gray-900">
            Your Rating <span className="text-red-500">*</span>
          </Label>
          <div className="flex space-x-1 sm:space-x-2 mt-2">
            {STAR_RATINGS.map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onRatingChange(star)}
                className={`p-0.5 sm:p-1 transition-colors ${
                  rating >= star
                    ? 'text-yellow-400'
                    : 'text-gray-400'
                } hover:text-yellow-400`}
              >
                <Star 
                  className={`h-5 w-5 sm:h-6 sm:w-6 ${
                    rating >= star 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-gray-400 stroke-2 fill-none'
                  }`} 
                />
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="comments" className="text-xs sm:text-sm font-medium text-gray-900">
            Comments (Optional)
          </Label>
          <Textarea
            id="comments"
            placeholder="Share your thoughts about yesterday's meal..."
            value={review}
            onChange={(e) => onReviewChange(e.target.value)}
            rows={4}
            className="mt-2 bg-white text-sm sm:text-base"
          />
        </div>
        <Button
          onClick={onSubmit}
          disabled={submittingRating || rating === 0 || !previousMenu}
          className="w-full bg-blue-400 hover:bg-blue-500 text-white text-sm sm:text-base py-2 sm:py-2.5"
        >
          {submittingRating ? 'Submitting...' : 'Submit Feedback'}
        </Button>
      </CardContent>
    </Card>
  )
}
