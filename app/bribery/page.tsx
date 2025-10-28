"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { pirates } from "@/lib/game-data"
import { getGameState, submitBribes } from "@/lib/actions"

export default function BriberyPage() {
  const router = useRouter()
  const [selectedPirates, setSelectedPirates] = useState<number[]>([])
  const [bribeAmounts, setBribeAmounts] = useState<Record<number, number>>({})
  const [captainShare, setCaptainShare] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(false)
  const [totalCoins, setTotalCoins] = useState(100)

  // Filter out the captain (pirate with id 1)
  const otherPirates = pirates.filter((pirate) => pirate.id !== 1)

  useEffect(() => {
    async function loadGameState() {
      try {
        const state = await getGameState()
        if (state.proposal && state.proposal[1]) {
          setCaptainShare(state.proposal[1])
        }
        if (state.totalCoins) {
          setTotalCoins(state.totalCoins)
        }

        // Initialize bribe amounts
        const initialBribeAmounts: Record<number, number> = {}
        otherPirates.forEach((pirate) => {
          initialBribeAmounts[pirate.id] = 5 // Default bribe amount
        })
        setBribeAmounts(initialBribeAmounts)
      } catch (error) {
        console.error("Failed to load game state:", error)
      }
    }

    loadGameState()
  }, [])

  function togglePirate(id: number) {
    setSelectedPirates((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  function handleBribeAmountChange(id: number, value: number[]) {
    setBribeAmounts((prev) => ({
      ...prev,
      [id]: value[0],
    }))
  }

  // Calculate total bribe amount
  const totalBribeAmount = selectedPirates.reduce((sum, id) => sum + (bribeAmounts[id] || 0), 0)

  // Check if captain has enough coins for bribes
  const canAffordBribes = totalBribeAmount <= captainShare

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    if (!canAffordBribes) {
      alert("You don't have enough coins for these bribes!")
      setIsLoading(false)
      return
    }

    try {
      // Filter bribe amounts to only include selected pirates
      const finalBribeAmounts: Record<number, number> = {}
      selectedPirates.forEach((id) => {
        finalBribeAmounts[id] = bribeAmounts[id] || 5
      })

      await submitBribes(selectedPirates, finalBribeAmounts, captainShare - totalBribeAmount)
      router.push("/voting")
    } catch (error) {
      console.error("Failed to submit bribes:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-amber-500">Bribe Your Crew</CardTitle>
          <p className="text-gray-400">Select pirates to bribe for their votes</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-md bg-amber-500/10 p-4 text-sm">
              <p className="text-amber-500">
                As the captain, you can bribe other pirates to vote in favor of your proposal. Each bribe costs coins
                from your share, but increases the chance of acceptance.
              </p>
              <div className="mt-2 flex items-center justify-between rounded-md bg-black/50 p-2">
                <span>Your share:</span>
                <span className="font-bold">{captainShare} coins</span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-md bg-black/50 p-2">
                <span>Total bribes:</span>
                <span className={`font-bold ${!canAffordBribes ? "text-red-500" : "text-green-500"}`}>
                  {totalBribeAmount} coins
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-md bg-black/50 p-2">
                <span>Remaining after bribes:</span>
                <span className={`font-bold ${!canAffordBribes ? "text-red-500" : "text-green-500"}`}>
                  {captainShare - totalBribeAmount} coins
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
              {otherPirates.map((pirate) => (
                <div key={pirate.id} className="pirate-card flex flex-col space-y-4 p-4">
                  <div className="flex items-start space-x-4">
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full border-2 border-amber-500">
                      <Image
                        src={`/avatars/pirate${pirate.id}.png`}

                        alt={pirate.name}
                        width={64}
                        height={64}
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-grow space-y-2">
                      <h3 className="text-lg font-bold text-amber-500">{pirate.name}</h3>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`bribe-${pirate.id}`}
                          checked={selectedPirates.includes(pirate.id)}
                          onCheckedChange={() => togglePirate(pirate.id)}
                          className="border-amber-500 data-[state=checked]:bg-amber-500 data-[state=checked]:text-black"
                        />
                        <Label htmlFor={`bribe-${pirate.id}`} className="cursor-pointer text-sm text-gray-300">
                          Bribe this pirate
                        </Label>
                      </div>
                      <p className="text-xs text-gray-400">Greed Level: {pirate.greed}/10</p>
                    </div>
                  </div>

                  {selectedPirates.includes(pirate.id) && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={`amount-${pirate.id}`} className="text-sm">
                          Bribe Amount:
                        </Label>
                        <span className="text-sm font-bold text-amber-500">{bribeAmounts[pirate.id] || 5} coins</span>
                      </div>
                      <Slider
                        id={`amount-${pirate.id}`}
                        min={1}
                        max={20}
                        step={1}
                        value={[bribeAmounts[pirate.id] || 5]}
                        onValueChange={(value) => handleBribeAmountChange(pirate.id, value)}
                        className="py-2"
                      />
                      <p className="text-xs text-gray-400">
                        Effectiveness: Reduces threshold by{" "}
                        {Math.round((1 - (bribeAmounts[pirate.id] || 5) / 10) * 100)}%
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-center pt-4">
              <Button
                type="submit"
                className="bg-amber-500 text-black hover:bg-amber-600"
                size="lg"
                disabled={isLoading || !canAffordBribes}
              >
                {isLoading ? "Processing..." : "Continue to Voting"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
