"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { pirates } from "@/lib/game-data"
import { getGameState, proposeSplit } from "@/lib/actions"

export default function SplitPage() {
  const router = useRouter()
  const [totalCoins, setTotalCoins] = useState<number>(100)
  const [shares, setShares] = useState<Record<number, number>>(
    pirates.reduce((acc, pirate) => ({ ...acc, [pirate.id]: 0 }), {}),
  )
  const [remaining, setRemaining] = useState<number>(totalCoins)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadGameState() {
      const state = await getGameState()
      if (state.totalCoins) {
        setTotalCoins(state.totalCoins)
        setRemaining(state.totalCoins)
      }
    }

    loadGameState()
  }, [])

  function handleShareChange(id: number, value: string) {
    const numValue = Number.parseInt(value) || 0
    const newShares = { ...shares, [id]: numValue }
    setShares(newShares)

    const total = Object.values(newShares).reduce((sum, val) => sum + val, 0)
    setRemaining(totalCoins - total)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError(null)

    const total = Object.values(shares).reduce((sum, val) => sum + val, 0)

    if (total !== totalCoins) {
      setError(`You must distribute exactly ${totalCoins} coins. Currently: ${total}`)
      setIsLoading(false)
      return
    }

    try {
      await proposeSplit(shares)
      router.push("/bribery")
    } catch (error) {
      setError("Failed to submit proposal")
      console.error("Failed to submit proposal:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-amber-500">Treasure Split</CardTitle>
          <p className="text-gray-400">As the captain, propose how to split the {totalCoins} gold coins</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="rounded-md bg-red-500/20 p-3 text-center text-sm text-red-500">{error}</div>}

            <div className="flex items-center justify-between rounded-md bg-amber-500/10 p-4">
              <span className="text-amber-500">Remaining coins to distribute:</span>
              <span className={`font-bold ${remaining < 0 ? "text-red-500" : "text-amber-500"}`}>{remaining}</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pirates.map((pirate) => (
                <div
                  key={pirate.id}
                  className={`pirate-card flex flex-col items-center space-y-3 p-4 ${pirate.id === 1 ? "captain" : ""}`}
                >
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-amber-500">
                    <Image
                    src={`/avatars/pirate${pirate.id}.png`}
                    alt={pirate.name}
                    width={64}
                    height={64}
                    className="object-cover"
                    />

                  </div>
                  <h3 className="text-lg font-bold text-amber-500">{pirate.name}</h3>
                  <div className="w-full space-y-2">
                    <Label htmlFor={`share-${pirate.id}`} className="text-sm">
                      Share:
                    </Label>
                    <Input
                      id={`share-${pirate.id}`}
                      type="number"
                      min={0}
                      max={totalCoins}
                      value={shares[pirate.id]}
                      onChange={(e) => handleShareChange(pirate.id, e.target.value)}
                      className="border-amber-500/30 bg-black/50 text-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center pt-4">
              <Button
                type="submit"
                className="bg-amber-500 text-black hover:bg-amber-600"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? "Submitting..." : "Propose Split"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
