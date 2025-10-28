"use client"

import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { pirates } from "@/lib/game-data"

export default function CharactersPage() {
  const router = useRouter()

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-amber-500">Meet the Crew</CardTitle>
          <p className="text-gray-400">Learn about your fellow pirates and their positions in the hierarchy</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pirates.map((pirate) => (
              <div
                key={pirate.id}
                className={`pirate-card flex flex-col items-center space-y-3 p-4 text-center ${
                  pirate.id === 1 ? "captain" : ""
                }`}
              >
                <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-amber-500">
                  <Image
                  src={`/avatars/pirate${pirate.id}.png`}
                  alt={pirate.name}
                  width={96}
                  height={96}
                  className="object-cover"
                  />

                </div>
                <h3 className="text-xl font-bold text-amber-500">{pirate.name}</h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-semibold text-amber-500">Rank:</span>{" "}
                    {pirate.id === 1 ? "Captain" : `${pirate.id}${getOrdinalSuffix(pirate.id)} Mate`}
                  </p>
                  <p>
                    <span className="font-semibold text-amber-500">Power:</span> {pirate.power}
                  </p>
                  <p>
                    <span className="font-semibold text-amber-500">Greed:</span> {pirate.greed}/10
                  </p>
                </div>
                {pirate.id === 1 && (
                  <div className="mt-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-500">
                    Current Captain
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <Button
              onClick={() => router.push("/theft")}
              className="bg-amber-500 text-black hover:bg-amber-600"
              size="lg"
            >
              Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

function getOrdinalSuffix(num: number): string {
  const j = num % 10,
    k = num % 100
  if (j === 1 && k !== 11) {
    return "st"
  }
  if (j === 2 && k !== 12) {
    return "nd"
  }
  if (j === 3 && k !== 13) {
    return "rd"
  }
  return "th"
}
