'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function ListingDetailPage() {
  const params = useParams()
  const [listing, setListing] = useState<any>(null)

  useEffect(() => {
    // In a real implementation, fetch listing details from API
    // For now, showing placeholder
    setListing({
      id: params.id,
      grade: 'A',
      condition: 'new',
      qtyAvailable: 1000,
      pricePerUnit: 12.50,
    })
  }, [params.id])

  if (!listing) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Grade {listing.grade} {listing.condition} EUR1 Pallets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p><strong>Quantity:</strong> {listing.qtyAvailable} units</p>
              <p><strong>Price:</strong> €{listing.pricePerUnit}</p>
              <Button>Send Inquiry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
