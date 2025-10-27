'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

export default function BrowsePage() {
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    country: '',
    postcode: '',
    radiusKm: '100',
    grade: '',
    condition: '',
  })

  const searchListings = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.country) params.append('country', filters.country)
      if (filters.postcode) params.append('postcode', filters.postcode)
      if (filters.radiusKm) params.append('radiusKm', filters.radiusKm)
      if (filters.grade) params.append('grade', filters.grade)
      if (filters.condition) params.append('condition', filters.condition)

      const res = await fetch(`/api/listings/search?${params}`)
      const data = await res.json()
      setListings(data.listings || [])
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchListings()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Browse Listings</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <Select value={filters.country} onValueChange={(v) => setFilters({ ...filters, country: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DE">Germany</SelectItem>
                  <SelectItem value="PL">Poland</SelectItem>
                  <SelectItem value="NL">Netherlands</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Postcode"
                value={filters.postcode}
                onChange={(e) => setFilters({ ...filters, postcode: e.target.value })}
              />

              <Input
                type="number"
                placeholder="Radius (km)"
                value={filters.radiusKm}
                onChange={(e) => setFilters({ ...filters, radiusKm: e.target.value })}
              />

              <Select value={filters.grade} onValueChange={(v) => setFilters({ ...filters, grade: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Grade A</SelectItem>
                  <SelectItem value="B">Grade B</SelectItem>
                  <SelectItem value="C">Grade C</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.condition} onValueChange={(v) => setFilters({ ...filters, condition: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="repaired">Repaired</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={searchListings} className="mt-4" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing: any) => (
            <Card key={listing.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span className="text-lg">
                    Grade {listing.grade} {listing.condition}
                  </span>
                  <Badge>{listing.ispm15 !== 'none' && `ISPM-15 ${listing.ispm15.toUpperCase()}`}</Badge>
                </CardTitle>
                <CardDescription>{listing.company.legalName}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p><strong>Quantity:</strong> {listing.qtyAvailable} units</p>
                  <p><strong>Min Order:</strong> {listing.minOrder} units</p>
                  <p><strong>Price:</strong> €{Number(listing.pricePerUnit).toFixed(2)} {listing.incVat ? '(incl. VAT)' : '(excl. VAT)'}</p>
                  <p><strong>Location:</strong> {listing.pickupPostcode}</p>
                  <p><strong>Lead Time:</strong> {listing.leadTimeDays} days</p>
                  {listing.company.verified && (
                    <Badge variant="secondary">Verified Seller</Badge>
                  )}
                </div>
                <Link href={`/listings/${listing.id}`}>
                  <Button className="w-full mt-4" variant="outline">View Details</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {listings.length === 0 && !loading && (
          <p className="text-center text-slate-600 mt-8">No listings found. Try adjusting your filters.</p>
        )}
      </div>
    </div>
  )
}
