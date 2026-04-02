"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserLayout } from '@/components/user/UserLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { requestAPI, menuAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Clock } from 'lucide-react'

export default function RequestsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [menu, setMenu] = useState<any>(null)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedFoodItem, setSelectedFoodItem] = useState<number | null>(null)
  const [specialRequest, setSpecialRequest] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [menuData, requestsData] = await Promise.all([
        menuAPI.getTodayMenu(),
        requestAPI.getMyRequests().catch(() => ({ requests: [] })),
      ])
      setMenu(menuData)
      setRequests(requestsData.requests || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!menu?.menu) {
      toast({
        title: "Error",
        description: "No menu available",
        variant: "destructive",
      })
      return
    }

    if (!menu.request_window_open) {
      toast({
        title: "Request Window Closed",
        description: "Requests are only accepted between 1:00 PM and 3:00 PM.",
        variant: "destructive",
      })
      return
    }

    if (!selectedFoodItem && !specialRequest.trim()) {
      toast({
        title: "Invalid Request",
        description: "Please select a food item or enter a special request",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      await requestAPI.submitRequest(
        menu.menu.id,
        selectedFoodItem || undefined,
        specialRequest.trim() || undefined
      )
      toast({
        title: "Request submitted!",
        description: "Your food request has been recorded.",
      })
      setSelectedFoodItem(null)
      setSpecialRequest('')
      fetchData()
    } catch (error: any) {
      toast({
        title: "Request failed",
        description: error.response?.data?.detail || "Failed to submit request",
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Request Food</h1>
          <p className="text-gray-600">Submit food requests during the request window</p>
        </div>
        {/* Request Window Status */}
        {menu?.request_window_open && (
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Request Window Open (1:00 PM - 3:00 PM)</span>
            </div>
          </div>
        )}

        {!menu?.request_window_open && (
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-full">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Request Window Closed</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p>Loading...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Submit Food Request</CardTitle>
                <CardDescription>
                  Select a food item from today's menu or enter a special request
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {menu?.menu?.food_items && menu.menu.food_items.length > 0 && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Food Item (Optional)</label>
                    <div className="space-y-2">
                      {menu.menu.food_items.map((item: any) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedFoodItem(item.id)}
                          className={`w-full text-left p-4 border rounded-lg transition-colors ${
                            selectedFoodItem === item.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300 bg-gray-50'
                          }`}
                        >
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {item.portion_quantity} {item.portion_unit} / Person
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium mb-2 block">Special Request (Optional)</label>
                  <Textarea
                    placeholder="Enter any special dietary requirements or requests..."
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    rows={4}
                    className="mt-2"
                  />
                </div>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={handleSubmit}
                  disabled={submitting || !menu?.request_window_open}
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Requests</CardTitle>
                <CardDescription>Your previous food requests</CardDescription>
              </CardHeader>
              <CardContent>
                {requests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No requests yet</p>
                ) : (
                  <div className="space-y-3">
                    {requests.map((request: any) => (
                      <div key={request.id} className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-gray-900">
                              {request.food_item_name || 'Special Request'}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {new Date(request.requested_at).toLocaleString()}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            request.status === 'fulfilled' ? 'bg-green-100 text-green-800' :
                            request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {request.status}
                          </span>
                        </div>
                        {request.special_request && (
                          <p className="text-sm text-gray-700 mt-2">{request.special_request}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

      </div>
    </UserLayout>
  )
}
