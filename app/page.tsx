"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function Home() {
  const router = useRouter()
  const { isAuthenticated, isAdmin, loading } = useAuth()

  useEffect(() => {
    // Always redirect to vote for users, admin dashboard for admins
    if (!loading) {
      if (isAuthenticated && isAdmin) {
        router.push('/admin/dashboard')
      } else {
        router.push('/vote')
      }
    }
  }, [isAuthenticated, isAdmin, loading, router])

  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-lg">Loading...</div>
    </div>
  )
}
