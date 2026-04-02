"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { adminAPI } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function AdminFoodsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [foods, setFoods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingFood, setEditingFood] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    portion_quantity: 1,
    portion_unit: 'piece',
    category: '',
  })

  useEffect(() => {
    fetchFoods()
  }, [])

  const fetchFoods = async () => {
    try {
      const data = await adminAPI.getFoods().catch(() => [])
      setFoods(data)
    } catch (error) {
      console.error('Failed to fetch foods:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingFood(null)
    setFormData({
      name: '',
      description: '',
      portion_quantity: 1,
      portion_unit: 'piece',
      category: '',
    })
    setDialogOpen(true)
  }

  const handleEdit = (food: any) => {
    setEditingFood(food)
    setFormData({
      name: food.name,
      description: food.description || '',
      portion_quantity: food.portion_quantity,
      portion_unit: food.portion_unit,
      category: food.category || '',
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this food item?')) return

    try {
      await adminAPI.deleteFood(id)
      toast({
        title: "Food deleted",
        description: "Food item has been deleted successfully",
      })
      fetchFoods()
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error.response?.data?.detail || "Failed to delete food item",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingFood) {
        await adminAPI.updateFood(editingFood.id, formData)
        toast({
          title: "Food updated",
          description: "Food item has been updated successfully",
        })
      } else {
        await adminAPI.createFood(formData)
        toast({
          title: "Food created",
          description: "Food item has been created successfully",
        })
      }
      setDialogOpen(false)
      fetchFoods()
    } catch (error: any) {
      toast({
        title: "Operation failed",
        description: error.response?.data?.detail || "Failed to save food item",
        variant: "destructive",
      })
    }
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Food Items</h1>
            <p className="text-gray-600">Manage food items in the system</p>
          </div>
          <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Food Item
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p>Loading foods...</p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Portion</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {foods.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                        No food items found
                      </TableCell>
                    </TableRow>
                  ) : (
                    foods.map((food) => (
                      <TableRow key={food.id}>
                        <TableCell className="font-medium">{food.name}</TableCell>
                        <TableCell>{food.description || '-'}</TableCell>
                        <TableCell>{food.portion_quantity} {food.portion_unit}</TableCell>
                        <TableCell>{food.category || '-'}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(food)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(food.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFood ? 'Edit Food Item' : 'Create Food Item'}</DialogTitle>
              <DialogDescription>
                {editingFood ? 'Update food item details' : 'Add a new food item to the system'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="portion_quantity">Portion Quantity *</Label>
                  <Input
                    id="portion_quantity"
                    type="number"
                    step="0.1"
                    value={formData.portion_quantity}
                    onChange={(e) => setFormData({ ...formData, portion_quantity: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="portion_unit">Portion Unit *</Label>
                  <Input
                    id="portion_unit"
                    value={formData.portion_unit}
                    onChange={(e) => setFormData({ ...formData, portion_unit: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., breakfast, lunch, snack"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingFood ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  )
}
