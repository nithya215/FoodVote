"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { UserLayout } from '@/components/user/UserLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ratingAPI } from '@/lib/api'
import { ArrowLeft, Star } from 'lucide-react'

export default function HistoryPage() {
  const router = useRouter()
  const [ratings, setRatings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const data = await ratingAPI.getRatingHistory().catch(() => ({ ratings: [] }))
      setRatings(data.ratings || [])
    } catch (error) {
      console.error('Failed to fetch history:', error)
      setRatings([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    } catch (error) {
      return dateString
    }
  }

  return (
    <UserLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex items-center space-x-2 sm:space-x-4">
          <Link href="/vote">
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Food History</h1>
        </div>

        {/* Food History List */}
        {loading ? (
          <div className="text-center py-12">
            <p>Loading history...</p>
          </div>
        ) : ratings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No food history available</p>
          </div>
        ) : (
          <div className="space-y-3">
            {ratings.map((rating: any) => (
              <Card key={rating.id} className="bg-gray-50">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2 sm:gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 mb-1">
                        {formatDate(rating.menu_date || rating.rated_at)}
                      </div>
                      <div className="text-base sm:text-lg font-bold text-gray-900 truncate">
                        {rating.food_item_name || 'Unknown Food'}
                      </div>
                    </div>
                    <div className="flex items-center space-x-0.5 sm:space-x-1 flex-shrink-0">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 sm:h-5 sm:w-5 ${
                            star <= (rating.rating || 0)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}
