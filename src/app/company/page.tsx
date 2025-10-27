'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export default function CompanyPage() {
  const { data: session } = useSession()
  const [company, setCompany] = useState<any>(null)
  const [formData, setFormData] = useState({
    legalName: '',
    vat: '',
    address: '',
    epalLicenseNo: '',
    country: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchCompany()
  }, [])

  const fetchCompany = async () => {
    try {
      const res = await fetch('/api/company')
      const data = await res.json()
      if (data.company) {
        setCompany(data.company)
        setFormData({
          legalName: data.company.legalName || '',
          vat: data.company.vat || '',
          address: data.company.address || '',
          epalLicenseNo: data.company.epalLicenseNo || '',
          country: data.company.country || '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch company:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/company', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        alert('Company updated successfully')
        fetchCompany()
      }
    } catch (error) {
      console.error('Failed to update company:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!company) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Company Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label>Legal Name</Label>
                    <Input
                      value={formData.legalName}
                      onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label>VAT Number</Label>
                    <Input
                      value={formData.vat}
                      onChange={(e) => setFormData({ ...formData, vat: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label>Address</Label>
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label>EPAL License Number (optional)</Label>
                    <Input
                      value={formData.epalLicenseNo}
                      onChange={(e) => setFormData({ ...formData, epalLicenseNo: e.target.value })}
                      placeholder="e.g., DE-EPAL-001234"
                    />
                  </div>

                  <div>
                    <Label>Country</Label>
                    <Input
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      maxLength={2}
                      required
                    />
                  </div>

                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Verification Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-2">Company Verification</p>
                    {company.verified ? (
                      <Badge variant="default">Verified</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </div>

                  {company.epalLicenseNo && (
                    <div>
                      <p className="text-sm text-slate-600 mb-2">EPAL License</p>
                      <p className="text-sm font-mono">{company.epalLicenseNo}</p>
                    </div>
                  )}

                  <div className="pt-4 border-t">
                    <p className="text-xs text-slate-500">
                      Verified companies receive a badge on their listings and gain buyer trust.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
