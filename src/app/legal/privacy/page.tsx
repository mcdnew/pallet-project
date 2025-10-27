import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
        <Card>
          <CardHeader>
            <CardTitle>Data Protection & Privacy</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <h3 className="font-bold">Information We Collect</h3>
            <p>We collect business information necessary to operate the marketplace including company details, contact information, and transaction data.</p>

            <h3 className="font-bold mt-4">How We Use Your Data</h3>
            <ul>
              <li>Facilitate B2B transactions</li>
              <li>Verify company credentials and EPAL licenses</li>
              <li>Communicate about inquiries and listings</li>
              <li>Improve platform functionality</li>
            </ul>

            <h3 className="font-bold mt-4">Data Sharing</h3>
            <p>We share company information with potential trading partners within the marketplace. We do not sell data to third parties.</p>

            <h3 className="font-bold mt-4">Location Privacy</h3>
            <p>Exact pickup locations are fuzzed by {process.env.GEO_FUZZ_KM || 7} km for privacy. Precise locations are only shared after inquiry initiation.</p>

            <h3 className="font-bold mt-4">Data Retention</h3>
            <p>License documents are retained for {process.env.LICENSE_DOC_RETENTION_MONTHS || 24} months as required by regulations.</p>

            <h3 className="font-bold mt-4">Your Rights</h3>
            <p>You have the right to access, correct, and delete your data in accordance with GDPR.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
