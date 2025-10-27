'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function ListingsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Listings</h1>
          <Link href="/listings/new">
            <Button>Create New Listing</Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Pallet Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Your listings will appear here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
