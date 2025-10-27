'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function InquiriesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Inquiries</h1>
        <Card>
          <CardHeader>
            <CardTitle>Inquiry List</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">No inquiries yet.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
