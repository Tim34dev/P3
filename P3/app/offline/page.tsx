import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { WifiOff, Zap } from "lucide-react"

export const metadata: Metadata = {
  title: "Offline - PZEM Power Monitor",
  description: "You are currently offline",
}

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900">
            <WifiOff className="h-8 w-8 text-orange-600 dark:text-orange-400" />
          </div>
          <CardTitle className="text-2xl">You're Offline</CardTitle>
          <CardDescription>
            Don't worry! Your PZEM Power Monitor can still work offline with cached data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <Button asChild size="lg" className="w-full">
              <Link href="/">
                <Zap className="mr-2 h-4 w-4" />
                Return to App
              </Link>
            </Button>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Available Offline:</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-3 text-sm">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <span className="text-xs">📊</span>
                </div>
                <span className="text-slate-600 dark:text-slate-400">View cached power data</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                  <span className="text-xs">⚙️</span>
                </div>
                <span className="text-slate-600 dark:text-slate-400">Access device controls</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                  <span className="text-xs">📱</span>
                </div>
                <span className="text-slate-600 dark:text-slate-400">Full PWA functionality</span>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            <p>The app will automatically sync when you're back online</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
