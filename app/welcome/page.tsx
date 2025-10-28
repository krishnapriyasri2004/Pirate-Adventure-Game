"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skull, Anchor, Compass } from "lucide-react"
import { getGameState } from "@/lib/actions"
import { pirates } from "@/lib/game-data"

export default function WelcomePage() {
  const router = useRouter()
  const [currentCaptain, setCurrentCaptain] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadGameState() {
      try {
        const state = await getGameState()
        if (state.currentCaptain) {
          setCurrentCaptain(state.currentCaptain)
        }
      } catch (error) {
        console.error("Failed to load game state:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadGameState()
  }, [])

  const captain = pirates.find((p) => p.id === currentCaptain) || pirates[0]

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <p className="text-amber-500">Loading game...</p>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-2xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20">
            <Skull className="h-8 w-8 text-amber-500" />
          </div>
          <CardTitle className="text-4xl font-bold text-amber-500">Welcome, {captain.name}!</CardTitle>
          <CardDescription className="text-xl text-gray-400">To the Ultimate Treasure Split Game</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 text-center">
            <p className="text-lg">
              Ahoy there, matey! You&apos;ve joined a crew of ruthless pirates who&apos;ve just plundered a treasure
              chest.
            </p>
            <p className="text-lg">Now comes the tricky part - dividing the loot without walking the plank!</p>

            {currentCaptain !== 1 && (
              <div className="rounded-md bg-amber-500/10 p-4 text-amber-500">
                <p>
                  The previous captain was eliminated! As the {currentCaptain}
                  {getOrdinalSuffix(currentCaptain)} mate, you are now in charge.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="pirate-card flex flex-col items-center space-y-2 p-4 text-center">
              <Anchor className="h-8 w-8 text-amber-500" />
              <h3 className="text-lg font-semibold text-amber-500">Strategy</h3>
              <p className="text-sm text-gray-400">
                Use game theory to propose splits that will be accepted by the crew
              </p>
            </div>
            <div className="pirate-card flex flex-col items-center space-y-2 p-4 text-center">
              <Compass className="h-8 w-8 text-amber-500" />
              <h3 className="text-lg font-semibold text-amber-500">Negotiation</h3>
              <p className="text-sm text-gray-400">Bribe other pirates to vote in your favor and secure your share</p>
            </div>
            <div className="pirate-card flex flex-col items-center space-y-2 p-4 text-center">
              <Skull className="h-8 w-8 text-amber-500" />
              <h3 className="text-lg font-semibold text-amber-500">Survival</h3>
              <p className="text-sm text-gray-400">
                Avoid being eliminated by making proposals that benefit the majority
              </p>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Button
              onClick={() => router.push("/characters")}
              className="bg-amber-500 text-black hover:bg-amber-600"
              size="lg"
            >
              Begin Adventure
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
