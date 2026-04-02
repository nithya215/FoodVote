"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { adminAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Plus, Edit, Trash2, Lock, Unlock } from 'lucide-react'

export default function AdminMenusPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [menus, setMenus] = useState<any[]>([])
  const [foods, setFoods] = useState<any[]>([])
  const [caterers, setCaterers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState<any>(null)
  const [formData, setFormData] = useState({
    menu_date: '',
    caterer_id: '',
    is_locked: false,
    status: 'active',
    food_item_ids: [] as number[],
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [menusData, foodsData, caterersData] = await Promise.all([
        adminAPI.getMenus().catch(() => []),
        adminAPI.getFoods().catch(() => []),
        adminAPI.getCaterers().catch(() => []),
      ])
      setMenus(menusData)
      setFoods(foodsData)
      setCaterers(caterersData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingMenu(null)
    setFormData({
      menu_date: new Date().toISOString().split('T')[0],
      caterer_id: '',
      is_locked: false,
      status: 'active',
      food_item_ids: [],
    })
    setDialogOpen(true)
  }

  const handleEdit = (menu: any) => {
    setEditingMenu(menu)
    setFormData({
      menu_date: menu.menu_date,
      caterer_id: menu.caterer_id?.toString() || '',
      is_locked: menu.is_locked,
      status: menu.status,
      food_item_ids: menu.food_items?.map((f: any) => f.id) || [],
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this menu?')) return

    try {
      await adminAPI.deleteMenu(id)
      toast({
        title: "Menu deleted",
        description: "Menu has been deleted successfully",
      })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error.response?.data?.detail || "Failed to delete menu",
        variant: "destructive",
      })
    }
  }

  const handleToggleLock = async (menu: any) => {
    try {
      await adminAPI.updateMenu(menu.id, { is_locked: !menu.is_locked })
      toast({
        title: menu.is_locked ? "Menu unlocked" : "Menu locked",
        description: `Menu has been ${menu.is_locked ? 'unlocked' : 'locked'}`,
      })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Operation failed",
        description: error.response?.data?.detail || "Failed to update menu",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const submitData = {
        ...formData,
        caterer_id: formData.caterer_id ? parseInt(formData.caterer_id) : null,
        food_item_ids: formData.food_item_ids,
      }
      
      if (editingMenu) {
        await adminAPI.updateMenu(editingMenu.id, submitData)
        toast({
          title: "Menu updated",
          description: "Menu has been updated successfully",
        })
      } else {
        await adminAPI.createMenu(submitData)
        toast({
          title: "Menu created",
          description: "Menu has been created successfully",
        })
      }
      setDialogOpen(false)
      fetchData()
    } catch (error: any) {
      toast({
        title: "Operation failed",
        description: error.response?.data?.detail || "Failed to save menu",
        variant: "destructive",
      })
    }
  }

  const toggleFoodItem = (foodId: number) => {
    setFormData({
      ...formData,
      food_item_ids: formData.food_item_ids.includes(foodId)
        ? formData.food_item_ids.filter(id => id !== foodId)
        : [...formData.food_item_ids, foodId],
    })
  }

  // Mock data for display - replace with actual API data
  const weeklyMenuItems = [
    { id: 1, name: 'Chicken Biryani', portion: '3 Nos / Person', caterer: 'Royal Caterers' },
    { id: 2, name: 'Dal Makhani', portion: '2 Servings / Person', caterer: 'Royal Caterers' },
    { id: 3, name: 'Paneer Butter Masala', portion: '2 Servings / Person', caterer: 'Taste Buds' },
    { id: 4, name: 'Veg Fried Rice', portion: '1 Plate / Person', caterer: 'Food Factory' },
  ]

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Menu Management</h1>
            <p className="text-gray-600">Manage food items available for voting</p>
          </div>
          <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Food Item
          </Button>
        </div>

        {/* Weekly Menu Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Weekly Menu</CardTitle>
            <CardDescription>Manage food items available for voting</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <p>Loading menu items...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {weeklyMenuItems.map((item) => (
                  <Card key={item.id} className="border border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">{item.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{item.portion}</p>
                          <a href="#" className="text-sm text-blue-600 hover:underline">
                            Caterer: {item.caterer}
                          </a>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4 text-gray-600" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Daily Menus Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Menus</CardTitle>
            <CardDescription>Manage daily food menus</CardDescription>
          </CardHeader>
          <CardContent>
            {menus.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No menus found. Create your first menu above.
              </div>
            ) : (
              <div className="space-y-4">
                {menus.map((menu) => (
                  <div key={menu.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{menu.menu_date}</h3>
                        <p className="text-sm text-gray-600">{menu.food_items?.length || 0} items • {menu.total_votes || 0} votes</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleLock(menu)}
                          title={menu.is_locked ? 'Unlock' : 'Lock'}
                        >
                          {menu.is_locked ? (
                            <Unlock className="h-4 w-4" />
                          ) : (
                            <Lock className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(menu)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(menu.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingMenu ? 'Edit Menu' : 'Create Menu'}</DialogTitle>
              <DialogDescription>
                {editingMenu ? 'Update menu details' : 'Create a new daily menu'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="menu_date">Menu Date *</Label>
                  <Input
                    id="menu_date"
                    type="date"
                    value={formData.menu_date}
                    onChange={(e) => setFormData({ ...formData, menu_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="caterer_id">Caterer</Label>
                  <select
                    id="caterer_id"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.caterer_id}
                    onChange={(e) => setFormData({ ...formData, caterer_id: e.target.value })}
                  >
                    <option value="">Select caterer</option>
                    {caterers.map((caterer) => (
                      <option key={caterer.id} value={caterer.id}>
                        {caterer.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_locked"
                  checked={formData.is_locked}
                  onChange={(e) => setFormData({ ...formData, is_locked: e.target.checked })}
                  className="h-4 w-4"
                />
                <Label htmlFor="is_locked">Lock voting for this menu</Label>
              </div>
              <div>
                <Label>Food Items *</Label>
                <div className="border rounded-lg p-4 max-h-60 overflow-y-auto mt-2">
                  {foods.length === 0 ? (
                    <p className="text-gray-500">No food items available</p>
                  ) : (
                    <div className="space-y-2">
                      {foods.map((food) => (
                        <label key={food.id} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.food_item_ids.includes(food.id)}
                            onChange={() => toggleFoodItem(food.id)}
                            className="h-4 w-4"
                          />
                          <span>{food.name} ({food.portion_quantity} {food.portion_unit})</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={formData.food_item_ids.length === 0}>
                  {editingMenu ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  )
}
