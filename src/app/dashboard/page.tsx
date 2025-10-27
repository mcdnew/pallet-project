'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!session?.user) {
    return null
  }

  const isSeller = session.user.role === 'seller'
  const isBuyer = session.user.role === 'buyer'
  const isAdmin = session.user.role === 'admin'

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-slate-600">Welcome back, {session.user.name || session.user.email}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">Role: {session.user.role}</p>
              <Link href="/company">
                <Button variant="outline" className="w-full">Manage Company</Button>
              </Link>
            </CardContent>
          </Card>

          {(isSeller || isAdmin) && (
            <Card>
              <CardHeader>
                <CardTitle>My Listings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4">Create and manage your pallet listings</p>
                <Link href="/listings/new">
                  <Button className="w-full">Create Listing</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">View and respond to inquiries</p>
              <Link href="/inquiries">
                <Button variant="outline" className="w-full">View Inquiries</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Browse Marketplace</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">Find pallets from verified sellers</p>
              <Link href="/browse">
                <Button variant="outline" className="w-full">Browse Listings</Button>
              </Link>
            </CardContent>
          </Card>

          {isAdmin && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Moderation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">Review flags and approve listings</p>
                  <Link href="/admin/moderation">
                    <Button variant="outline" className="w-full">Moderation Queue</Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">View platform metrics</p>
                  <Link href="/admin/analytics">
                    <Button variant="outline" className="w-full">View Analytics</Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Quick Links</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/help/epal" className="text-primary hover:underline">EPAL Specs</Link>
            <Link href="/help/grades" className="text-primary hover:underline">Quality Grades</Link>
            <Link href="/help/ispm15" className="text-primary hover:underline">ISPM-15 Guide</Link>
            <Link href="/legal/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
