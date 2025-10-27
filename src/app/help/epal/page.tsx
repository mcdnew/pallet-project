import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function EPALHelpPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">EPAL Specifications & Stamps</h1>
        <Card>
          <CardHeader>
            <CardTitle>EUR-1 Pallet Standards</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <p>The EUR-1 pallet (also known as Euro pallet) is standardized at 1200×800mm.</p>

            <h3 className="font-bold mt-4">Required Stamps</h3>
            <ul>
              <li><strong>Left side:</strong> EPAL oval stamp</li>
              <li><strong>Right side:</strong> EUR oval stamp</li>
              <li><strong>Center block:</strong> Producer code and repair nail (if repaired)</li>
            </ul>

            <h3 className="font-bold mt-4">EPAL License</h3>
            <p>Only licensed producers can manufacture genuine EPAL pallets. Verify the license number on the center block.</p>

            <h3 className="font-bold mt-4">Quality Control</h3>
            <p>All EPAL pallets undergo quality checks and meet strict dimensional and load capacity requirements.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
