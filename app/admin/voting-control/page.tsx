"use client"

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { adminAPI, menuAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Lock, Clock, AlertTriangle, Settings } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function VotingControlPage() {
  const { toast } = useToast()
  const [votingStatus, setVotingStatus] = useState<'Open' | 'Closed'>('Open')
  const [menu, setMenu] = useState<any>(null)
  const [foods, setFoods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [extendMinutes, setExtendMinutes] = useState('')
  const [selectedFoodId, setSelectedFoodId] = useState<string>('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [menuData, foodsData] = await Promise.all([
        menuAPI.getTodayMenu().catch(() => null),
        adminAPI.getFoods().catch(() => []),
      ])
      setMenu(menuData)
      setFoods(foodsData)
      
      // Determine voting status
      if (menuData?.voting_open) {
        setVotingStatus('Open')
      } else {
        setVotingStatus('Closed')
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCloseVoting = async () => {
    if (!confirm('Are you sure you want to close voting now? This action cannot be undone.')) {
      return
    }

    setProcessing(true)
    try {
      // TODO: Implement API endpoint for closing voting
      // await adminAPI.closeVoting()
      toast({
        title: "Voting Closed",
        description: "Voting has been closed successfully.",
      })
      setVotingStatus('Closed')
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to close voting",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleExtendTime = async () => {
    const minutes = parseInt(extendMinutes)
    if (!minutes || minutes <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number of minutes",
        variant: "destructive",
      })
      return
    }

    setProcessing(true)
    try {
      // TODO: Implement API endpoint for extending voting time
      // await adminAPI.extendVotingTime(minutes)
      toast({
        title: "Time Extended",
        description: `Voting time has been extended by ${minutes} minutes.`,
      })
      setExtendMinutes('')
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to extend voting time",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleManualOverride = async () => {
    if (!selectedFoodId) {
      toast({
        title: "Selection Required",
        description: "Please select a food item",
        variant: "destructive",
      })
      return
    }

    if (!confirm('Are you sure you want to override the voting results? This will lock the menu and set the selected food item as today\'s choice.')) {
      return
    }

    setProcessing(true)
    try {
      if (!menu?.menu) {
        toast({
          title: "Error",
          description: "No menu available for today",
          variant: "destructive",
        })
        return
      }

      // TODO: Implement API endpoint for manual override
      // await adminAPI.manualOverride(menu.menu.id, parseInt(selectedFoodId))
      toast({
        title: "Menu Overridden",
        description: "Today's food has been manually set.",
      })
      setSelectedFoodId('')
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to override menu",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Voting Control</h1>
          <p className="text-gray-600">Manage voting settings and controls</p>
        </div>

        <div className="space-y-6">
          {/* Voting Status Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Voting Status</CardTitle>
                  <CardDescription>Control the voting window for today</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`h-3 w-3 rounded-full ${
                    votingStatus === 'Open' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="font-medium">{votingStatus}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleCloseVoting}
                disabled={votingStatus === 'Closed' || processing}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Lock className="h-4 w-4 mr-2" />
                Close Voting Now
              </Button>
            </CardContent>
          </Card>

          {/* Extend Voting Time Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-gray-600" />
                <div>
                  <CardTitle>Extend Voting Time</CardTitle>
                  <CardDescription>Add extra time to the voting window</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end space-x-4">
                <div className="flex-1">
                  <Label htmlFor="extend-minutes">Minutes to extend</Label>
                  <Input
                    id="extend-minutes"
                    type="number"
                    placeholder="e.g., 30"
                    value={extendMinutes}
                    onChange={(e) => setExtendMinutes(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <Button
                  onClick={handleExtendTime}
                  disabled={!extendMinutes || processing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Extend Time
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Manual Override Card */}
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div>
                  <CardTitle>Manual Override</CardTitle>
                  <CardDescription>Override voting results and fix today's food manually</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-end space-x-4">
                  <div className="flex-1">
                    <Label htmlFor="food-select">Select Food Item</Label>
                    <Select value={selectedFoodId} onValueChange={setSelectedFoodId}>
                      <SelectTrigger id="food-select" className="mt-2">
                        <SelectValue placeholder="Choose food item" />
                      </SelectTrigger>
                      <SelectContent>
                        {foods.map((food) => (
                          <SelectItem key={food.id} value={food.id.toString()}>
                            {food.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleManualOverride}
                    disabled={!selectedFoodId || processing}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Fix Today's Food
                  </Button>
                </div>
                <div className="flex items-start space-x-2 text-sm text-yellow-700 bg-yellow-100 p-3 rounded-lg">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>This will override the voting results. Use with caution.</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Voting Rules Card */}
          <Card>
            <CardHeader>
              <CardTitle>Voting Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Voting window opens at 9:00 AM and closes at 1:00 PM</p>
                <p>• Users must rate yesterday's meal before voting for today</p>
                <p>• Each user can vote only once per day</p>
                <p>• Admin can override voting results and extend voting time</p>
                <p>• Manual override will lock the menu and prevent further votes</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
