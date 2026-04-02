"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserLayout } from '@/components/user/UserLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ratingAPI, menuAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Star } from 'lucide-react'

export default function FeedbackPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [ratings, setRatings] = useState<any[]>([])
  const [menu, setMenu] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [ratingValues, setRatingValues] = useState<Record<number, number>>({})
  const [reviews, setReviews] = useState<Record<number, string>>({})

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ratingsData, menuData] = await Promise.all([
        ratingAPI.getPreviousRatings(),
        menuAPI.getTodayMenu().catch(() => null),
      ])
      setRatings(ratingsData.ratings || [])
      setMenu(menuData)
      
      // Initialize rating values from existing ratings
      const existingRatings: Record<number, number> = {}
      const existingReviews: Record<number, string> = {}
      ratingsData.ratings?.forEach((r: any) => {
        existingRatings[r.food_item_id] = r.rating
        existingReviews[r.food_item_id] = r.review || ''
      })
      setRatingValues(existingRatings)
      setReviews(existingReviews)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRatingChange = (foodItemId: number, rating: number) => {
    setRatingValues({ ...ratingValues, [foodItemId]: rating })
  }

  const handleReviewChange = (foodItemId: number, review: string) => {
    setReviews({ ...reviews, [foodItemId]: review })
  }

  const handleSubmit = async (foodItemId: number, foodItemName: string) => {
    if (!ratingValues[foodItemId]) {
      toast({
        title: "Rating required",
        description: "Please select a rating (1-5 stars)",
        variant: "destructive",
      })
      return
    }

    if (!menu?.menu) {
      toast({
        title: "Error",
        description: "Menu information not available",
        variant: "destructive",
      })
      return
    }

    // Get previous day menu
    const previousDay = new Date()
    previousDay.setDate(previousDay.getDate() - 1)
    
    setSubmitting(true)
    try {
      // Note: In a real implementation, you'd need to get the previous day's menu ID
      // For now, we'll use a placeholder - this should be fetched from the API
      await ratingAPI.submitRating(
        menu.menu.id - 1, // This is a simplification - should get actual previous menu ID
        foodItemId,
        ratingValues[foodItemId],
        reviews[foodItemId]
      )
      toast({
        title: "Rating submitted!",
        description: `Thank you for rating ${foodItemName}`,
      })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Rating failed",
        description: error.response?.data?.detail || "Failed to submit rating",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <UserLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Rate Previous Meal</h1>
          <p className="text-gray-600">Please rate your meal from yesterday before voting for today.</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p>Loading...</p>
          </div>
        ) : ratings.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No Previous Meal</CardTitle>
              <CardDescription>There is no previous meal to rate.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="space-y-6">
            {ratings.map((rating: any) => (
              <Card key={rating.id}>
                <CardHeader>
                  <CardTitle>{rating.food_item_name}</CardTitle>
                  <CardDescription>Rate your experience (1-5 stars)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">
                      Your Rating <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex space-x-2 mt-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRatingChange(rating.food_item_id, star)}
                          className={`p-1 ${
                            ratingValues[rating.food_item_id] >= star
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          } hover:text-yellow-400 transition-colors`}
                        >
                          <Star className="h-6 w-6 fill-current" />
                        </button>
                      ))}
                    </div>
                    {ratingValues[rating.food_item_id] && (
                      <p className="text-sm text-gray-600 mt-2">
                        Selected: {ratingValues[rating.food_item_id]} stars
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor={`review-${rating.id}`} className="text-sm font-medium">
                      Comments (Optional)
                    </Label>
                    <Textarea
                      id={`review-${rating.id}`}
                      placeholder="Share your thoughts about yesterday's meal..."
                      value={reviews[rating.food_item_id] || ''}
                      onChange={(e) => handleReviewChange(rating.food_item_id, e.target.value)}
                      rows={4}
                      className="mt-2"
                    />
                  </div>
                  <Button
                    onClick={() => handleSubmit(rating.food_item_id, rating.food_item_name)}
                    disabled={submitting || !ratingValues[rating.food_item_id]}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {submitting ? 'Submitting...' : 'Submit Feedback'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}
