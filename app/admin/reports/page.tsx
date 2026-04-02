"use client"

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { adminAPI, menuAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { CheckCircle2, FileText, Download, Circle } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default function ProcurementReportPage() {
  const { toast } = useToast()
  const [menu, setMenu] = useState<any>(null)
  const [procurement, setProcurement] = useState<any[]>([])
  const [specialRequests, setSpecialRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [totalParticipants, setTotalParticipants] = useState(0)
  const [participationRate, setParticipationRate] = useState(0)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const menuData = await menuAPI.getTodayMenu().catch(() => null)
      setMenu(menuData)

      if (menuData?.menu) {
        // Fetch procurement details
        const quantities = await adminAPI.getFoodQuantities(menuData.menu.id).catch(() => [])
        setProcurement(quantities)

        // Calculate total participants
        const total = quantities.reduce((sum: number, item: any) => sum + item.user_count, 0)
        setTotalParticipants(total)

        // Calculate participation rate (mock - in real app, get from API)
        // Assuming total users is 73 (from the image showing 57% participation with 42 users)
        const totalUsers = 73
        setParticipationRate(Math.round((total / totalUsers) * 100))

        // Fetch special requests (mock - in real app, get from API)
        // TODO: Implement API endpoint for special requests
        setSpecialRequests([
          { id: 1, user_name: 'John Doe', request: 'Gluten-free alternative needed' },
          { id: 2, user_name: 'Jane Smith', request: 'Extra portion requested' },
          { id: 3, user_name: 'Bob Johnson', request: 'Vegetarian option needed' },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({
        title: "Error",
        description: "Failed to load procurement data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = () => {
    // TODO: Implement PDF/CSV download
    toast({
      title: "Download Started",
      description: "Procurement report download will be implemented soon.",
    })
  }

  // Get today's selected food (food with most votes or manually set)
  const getSelectedFood = () => {
    if (!menu?.menu?.food_items || menu.menu.food_items.length === 0) {
      return null
    }

    // Find food item with most votes
    const sortedFoods = [...menu.menu.food_items].sort((a: any, b: any) => 
      (b.vote_count || 0) - (a.vote_count || 0)
    )
    return sortedFoods[0]
  }

  const selectedFood = getSelectedFood()

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Procurement Report</h1>
          <p className="text-gray-600">View today's procurement details and requirements</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p>Loading procurement data...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Today's Selected Food Card */}
            {selectedFood && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <CardTitle>Today's Selected Food</CardTitle>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Voting Ended</div>
                      <div className="text-sm font-medium text-gray-900">1:00 PM</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedFood.name}
                  </div>
                  <div className="text-gray-600">
                    Caterer: {menu?.menu?.caterer_name || 'Not assigned'}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Procurement Details Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-gray-600" />
                    <CardTitle>Procurement Details</CardTitle>
                  </div>
                  <Button
                    onClick={handleDownloadReport}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Report
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {procurement.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No procurement data available</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>User Count</TableHead>
                        <TableHead>Portion / User</TableHead>
                        <TableHead className="text-right">Total Quantity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {procurement.map((item: any) => (
                        <TableRow key={item.food_item_id}>
                          <TableCell className="font-medium">{item.food_item_name}</TableCell>
                          <TableCell>{item.user_count}</TableCell>
                          <TableCell>
                            {item.portion_quantity} {item.portion_unit}
                          </TableCell>
                          <TableCell className="text-right font-bold text-blue-600">
                            {item.total_quantity} {item.portion_unit}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Total Participants</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">
                    {totalParticipants} Users
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Participation Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">
                    {participationRate}%
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Special Requests Card */}
            <Card>
              <CardHeader>
                <CardTitle>Special Requests ({specialRequests.length})</CardTitle>
                <CardDescription>User-specific food requests</CardDescription>
              </CardHeader>
              <CardContent>
                {specialRequests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No special requests</p>
                ) : (
                  <div className="space-y-3">
                    {specialRequests.map((request: any) => (
                      <div key={request.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Circle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" fill="currentColor" />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{request.user_name}</div>
                          <div className="text-sm text-gray-600 mt-1">{request.request}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
