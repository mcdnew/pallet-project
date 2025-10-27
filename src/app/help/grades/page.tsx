import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function GradesHelpPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Pallet Quality Grades</h1>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Grade A</CardTitle>
            </CardHeader>
            <CardContent>
              <p>New or like-new condition. No visible defects, full structural integrity. Suitable for all applications including export.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Grade B</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Minor cosmetic defects but structurally sound. May have been professionally repaired. Suitable for most applications.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Grade C</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Visible wear and tear. Suitable for light-duty use or single-trip applications. Not recommended for heavy loads.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
