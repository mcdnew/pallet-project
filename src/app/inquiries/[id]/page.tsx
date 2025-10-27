'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function InquiryDetailPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Inquiry Details</h1>
        <Card>
          <CardHeader>
            <CardTitle>Conversation</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Inquiry messages would appear here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
