import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">
            EPAL Marketplace
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            B2B Platform for EUR-1 Pallet Trading in the EU
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">Sign In</Button>
            </Link>
            <Link href="/browse">
              <Button size="lg" variant="outline">Browse Listings</Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card>
            <CardHeader>
              <CardTitle>Verified Suppliers</CardTitle>
              <CardDescription>
                EPAL-licensed sellers with compliance verification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                All listings verified for EPAL stamps, quality grades, and ISPM-15 compliance.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Local Search</CardTitle>
              <CardDescription>
                Find pallets by postcode and radius
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Geo-enabled search across Germany, Poland, Netherlands with radius filtering.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality Graded</CardTitle>
              <CardDescription>
                Transparent A/B/C grading system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Clear grade definitions with photo verification for every listing.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Invite-Only Access</h2>
          <p className="text-slate-600 mb-4">
            This marketplace is currently invite-only. Contact your account manager for an invite code.
          </p>
          <Link href="/invite">
            <Button variant="outline">Redeem Invite Code</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
