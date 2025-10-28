import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Skull } from "lucide-react"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20">
            <Skull className="h-8 w-8 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-bold text-amber-500">Pirate Treasure Split</CardTitle>
          <CardDescription className="text-gray-400">A game of strategy, negotiation, and betrayal</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Link href="/login" className="w-full">
            <Button className="w-full bg-amber-500 text-black hover:bg-amber-600">Login</Button>
          </Link>
          <Link href="/register" className="w-full">
            <Button variant="outline" className="w-full border-amber-500/50 text-amber-500 hover:bg-amber-500/10">
              Register
            </Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}
