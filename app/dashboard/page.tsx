"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function DashboardPage() {
  const router = useRouter()
  const { isAdmin, loading } = useAuth()

  useEffect(() => {
    // Redirect users away from dashboard
    if (!loading) {
      if (isAdmin) {
        router.push('/admin/dashboard')
      } else {
        router.push('/vote')
      }
    }
  }, [isAdmin, loading, router])

  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-lg">Loading...</div>
    </div>
  )
}
