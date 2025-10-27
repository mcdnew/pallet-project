import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function ISPM15HelpPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">ISPM-15 Treatment Guide</h1>
        <Card>
          <CardHeader>
            <CardTitle>International Standards for Phytosanitary Measures</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p>ISPM-15 is an international standard for wood packaging material used in international trade.</p>

            <h3 className="font-bold mt-4">Treatment Methods</h3>
            <ul>
              <li><strong>HT (Heat Treatment):</strong> Wood heated to 56°C core temperature for 30 minutes. Most common and environmentally friendly.</li>
              <li><strong>MB (Methyl Bromide):</strong> Chemical fumigation. Increasingly restricted due to environmental concerns.</li>
            </ul>

            <h3 className="font-bold mt-4">When is ISPM-15 Required?</h3>
            <p><strong>Within EU:</strong> Generally not required for intra-EU trade.</p>
            <p><strong>Export outside EU:</strong> Required for most international shipments to prevent pest transmission.</p>

            <h3 className="font-bold mt-4">Verification</h3>
            <p>Look for the IPPC stamp showing the treatment method (HT or MB) on the pallet or bundle marking.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
