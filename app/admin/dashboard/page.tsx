"use client"

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { adminAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, CheckCircle2, Clock, TrendingUp, Activity } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AdminDashboardPage() {
  const { toast } = useToast()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [votingStatus, setVotingStatus] = useState<'Open' | 'Closed'>('Open')

  useEffect(() => {
    fetchStats()
    // Check voting status based on time
    const now = new Date()
    const hour = now.getHours()
    setVotingStatus(hour < 13 ? 'Open' : 'Closed')
  }, [])

  const fetchStats = async () => {
    try {
      const data = await adminAPI.getDashboardStats()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
      toast({
        title: "Error",
        description: "Failed to load dashboard statistics. Make sure backend is running.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Mock voting trend data - in real app, fetch from API
  const votingTrendData = [
    { name: 'Chicken Biryani', votes: 32, percentage: 36 },
    { name: 'Paneer Butter Masala', votes: 24, percentage: 27 },
    { name: 'Veg Fried Rice', votes: 18, percentage: 20 },
    { name: 'Dal Makhani', votes: 15, percentage: 17 },
  ]

  // Mock recent activity - in real app, fetch from API
  const recentActivity = [
    { user: 'John Doe', action: 'voted for Chicken Biryani', time: '2 min ago' },
    { user: 'Jane Smith', action: 'submitted feedback (5 stars)', time: '5 min ago' },
    { user: 'Mike Johnson', action: 'voted for Paneer Butter Masala', time: '8 min ago' },
    { user: 'Sarah Wilson', action: 'submitted a special request', time: '12 min ago' },
  ]

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Voting Status:</span>
            <span className="flex items-center space-x-2">
              <span className={`h-2 w-2 rounded-full ${votingStatus === 'Open' ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="font-medium">{votingStatus}</span>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p>Loading statistics...</p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.total_users || 156}</div>
                  <p className="text-xs text-green-600 mt-1 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↑ 5% vs yesterday
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Votes Cast</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.today_votes || 89}</div>
                  <p className="text-xs text-green-600 mt-1 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↑ 12% vs yesterday
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Pending Votes</CardTitle>
                  <Clock className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.pending_votes || 67}</div>
                  <p className="text-xs text-gray-500 mt-1">Users who haven't voted</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Participation</CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.today_participation || 57}%</div>
                  <p className="text-xs text-green-600 mt-1 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↑ 3% vs yesterday
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Live Voting Trend */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Live Voting Trend</CardTitle>
                <CardDescription>Current voting distribution for today's menu</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={votingTrendData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} />
                    <Tooltip />
                    <Bar dataKey="votes" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {votingTrendData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-gray-600">{item.votes} votes ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Recent Activity</span>
                </CardTitle>
                <CardDescription>Latest user actions and interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3 pb-4 border-b last:border-0">
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{activity.user}</span>{' '}
                          <span className="text-gray-600">{activity.action}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
