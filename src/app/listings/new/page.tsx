'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export default function NewListingPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    grade: 'A',
    condition: 'new',
    ispm15: 'none',
    qtyAvailable: '',
    minOrder: '',
    pricePerUnit: '',
    incVat: false,
    loadMethod: 'bundled',
    stackHeightCm: '',
    leadTimeDays: '',
    pickupPostcode: '',
    deliveryRadiusKm: '',
    deliveryOffered: false,
    title: '',
    description: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = {
        ...formData,
        qtyAvailable: parseInt(formData.qtyAvailable),
        minOrder: parseInt(formData.minOrder),
        pricePerUnit: parseFloat(formData.pricePerUnit),
        stackHeightCm: formData.stackHeightCm ? parseInt(formData.stackHeightCm) : undefined,
        leadTimeDays: parseInt(formData.leadTimeDays),
        deliveryRadiusKm: parseInt(formData.deliveryRadiusKm),
      }

      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create listing')
      }

      router.push(`/listings/${data.listing.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Create New Listing</h1>

        <Card>
          <CardHeader>
            <CardTitle>Listing Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Grade</Label>
                  <Select value={formData.grade} onValueChange={(v) => setFormData({ ...formData, grade: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Grade A (New/Like-new)</SelectItem>
                      <SelectItem value="B">Grade B (Minor defects)</SelectItem>
                      <SelectItem value="C">Grade C (Visible wear)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Condition</Label>
                  <Select value={formData.condition} onValueChange={(v) => setFormData({ ...formData, condition: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="repaired">Repaired</SelectItem>
                      <SelectItem value="used">Used</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>ISPM-15 Treatment</Label>
                  <Select value={formData.ispm15} onValueChange={(v) => setFormData({ ...formData, ispm15: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (EU domestic only)</SelectItem>
                      <SelectItem value="ht">Heat Treatment (HT)</SelectItem>
                      <SelectItem value="mb">Methyl Bromide (MB)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Load Method</Label>
                  <Select value={formData.loadMethod} onValueChange={(v) => setFormData({ ...formData, loadMethod: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bundled">Bundled</SelectItem>
                      <SelectItem value="loose">Loose</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Quantity Available</Label>
                  <Input
                    type="number"
                    value={formData.qtyAvailable}
                    onChange={(e) => setFormData({ ...formData, qtyAvailable: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Minimum Order</Label>
                  <Input
                    type="number"
                    value={formData.minOrder}
                    onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Price per Unit (EUR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.pricePerUnit}
                    onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Lead Time (days)</Label>
                  <Input
                    type="number"
                    value={formData.leadTimeDays}
                    onChange={(e) => setFormData({ ...formData, leadTimeDays: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Pickup Postcode</Label>
                  <Input
                    value={formData.pickupPostcode}
                    onChange={(e) => setFormData({ ...formData, pickupPostcode: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Delivery Radius (km)</Label>
                  <Input
                    type="number"
                    value={formData.deliveryRadiusKm}
                    onChange={(e) => setFormData({ ...formData, deliveryRadiusKm: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Stack Height (cm, optional)</Label>
                  <Input
                    type="number"
                    value={formData.stackHeightCm}
                    onChange={(e) => setFormData({ ...formData, stackHeightCm: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Title (optional)</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Grade A New EUR1 Pallets - ISPM-15 HT"
                />
              </div>

              <div>
                <Label>Description (optional)</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional details about the pallets..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="incVat"
                  checked={formData.incVat}
                  onChange={(e) => setFormData({ ...formData, incVat: e.target.checked })}
                />
                <Label htmlFor="incVat">Price includes VAT</Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="deliveryOffered"
                  checked={formData.deliveryOffered}
                  onChange={(e) => setFormData({ ...formData, deliveryOffered: e.target.checked })}
                />
                <Label htmlFor="deliveryOffered">Delivery offered</Label>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Listing'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
