"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserLayout } from '@/components/user/UserLayout'
import { menuAPI, voteAPI, ratingAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { VOTING_CLOSE_TIME, TOAST_MESSAGES } from './data'
import type { Menu, Vote, PreviousMenu } from './types'
import { VoteHeader } from './components/vote-header'
import { VotingTimer } from './components/voting-timer'
import { RatingSection } from './components/rating-section'
import { MenuSection } from './components/menu-section'
import { RatingDialog } from './components/rating-dialog'

export default function VotePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [menu, setMenu] = useState<Menu | null>(null)
  const [myVote, setMyVote] = useState<Vote | null>(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [ratingRequired, setRatingRequired] = useState(false)
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
  const [selectedFood, setSelectedFood] = useState<number | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<string>('')
  const [rating, setRating] = useState<number>(0)
  const [review, setReview] = useState('')
  const [submittingRating, setSubmittingRating] = useState(false)
  const [previousMenu, setPreviousMenu] = useState<PreviousMenu | null>(null)

  useEffect(() => {
    fetchData()
    checkRatingRequired()
    startCountdown()
  }, [])

  const startCountdown = () => {
    const updateCountdown = () => {
      const now = new Date()
      const closeTime = new Date()
      closeTime.setHours(VOTING_CLOSE_TIME.hour, VOTING_CLOSE_TIME.minute, VOTING_CLOSE_TIME.second, 0)
      
      if (now >= closeTime) {
        setTimeRemaining('Closed')
        return
      }
      
      const diff = closeTime.getTime() - now.getTime()
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      setTimeRemaining(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`)
    }
    
    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)
    return () => clearInterval(interval)
  }

  const fetchData = async () => {
    try {
      const [menuData, voteData] = await Promise.all([
        menuAPI.getTodayMenu(),
        voteAPI.getMyVote().catch(() => ({ vote: null })),
      ])
      setMenu(menuData)
      setMyVote(voteData.vote)
      if (voteData.vote) {
        setSelectedFood(voteData.vote.food_item_id)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkRatingRequired = async () => {
    try {
      const ratingCheck = await voteAPI.checkRatingRequired().catch(() => ({ requires_rating: false }))
      if (ratingCheck.requires_rating) {
        setRatingRequired(true)
      }
      // Always fetch previous menu for rating section display
      const previousRatings = await ratingAPI.getPreviousRatings().catch(() => ({ ratings: [] }))
      if (previousRatings.ratings && previousRatings.ratings.length > 0) {
        setPreviousMenu(previousRatings.ratings[0])
      }
    } catch (error) {
      console.error('Failed to check rating:', error)
    }
  }

  const handleRatingSubmit = async () => {
    if (rating === 0) {
      toast({
        ...TOAST_MESSAGES.ratingRequired,
        variant: "destructive",
      })
      return
    }

    if (!previousMenu) {
      toast({
        ...TOAST_MESSAGES.previousMenuError,
        variant: "destructive",
      })
      return
    }

    setSubmittingRating(true)
    try {
      await ratingAPI.submitRating(
        previousMenu.daily_menu_id,
        previousMenu.food_item_id,
        rating,
        review
      )
      toast(TOAST_MESSAGES.ratingSubmitted)
      setRatingRequired(false)
      setRating(0)
      setReview('')
    } catch (error: any) {
      toast({
        ...TOAST_MESSAGES.ratingFailed,
        description: error.response?.data?.detail || TOAST_MESSAGES.ratingFailed.description,
        variant: "destructive",
      })
    } finally {
      setSubmittingRating(false)
    }
  }

  const handleVote = async () => {
    if (!selectedFood) {
      toast({
        ...TOAST_MESSAGES.selectFood,
        variant: "destructive",
      })
      return
    }

    if (!menu?.menu) {
      toast({
        ...TOAST_MESSAGES.noMenu,
        variant: "destructive",
      })
      return
    }

    if (ratingRequired) {
      setRatingDialogOpen(true)
      return
    }

    if (!menu.voting_open) {
      toast({
        ...TOAST_MESSAGES.votingClosed,
        variant: "destructive",
      })
      return
    }

    setVoting(true)
    try {
      await voteAPI.submitVote(menu.menu.id, selectedFood)
      toast(TOAST_MESSAGES.voteSubmitted)
      fetchData()
    } catch (error: any) {
      toast({
        ...TOAST_MESSAGES.voteFailed,
        description: error.response?.data?.detail || TOAST_MESSAGES.voteFailed.description,
        variant: "destructive",
      })
    } finally {
      setVoting(false)
    }
  }

  return (
    <UserLayout>
      <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-4xl mx-auto w-full min-h-full">
        <VoteHeader onRefresh={fetchData} />
        
        <VotingTimer 
          timeRemaining={timeRemaining} 
          votingOpen={menu?.voting_open || false} 
        />

        <RatingSection
          rating={rating}
          review={review}
          submittingRating={submittingRating}
          previousMenu={previousMenu}
          onRatingChange={setRating}
          onReviewChange={setReview}
          onSubmit={handleRatingSubmit}
        />

        <MenuSection
          menu={menu}
          loading={loading}
          selectedFood={selectedFood}
          myVote={myVote}
          voting={voting}
          ratingRequired={ratingRequired}
          onFoodSelect={setSelectedFood}
          onVote={handleVote}
        />

        <RatingDialog 
          open={ratingDialogOpen} 
          onOpenChange={setRatingDialogOpen} 
        />
      </div>
    </UserLayout>
  )
}
