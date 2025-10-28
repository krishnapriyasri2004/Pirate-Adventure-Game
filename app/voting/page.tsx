"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { pirates } from "@/lib/game-data"
import { getGameState, submitVote } from "@/lib/actions"
import { Check, X, AlertCircle, Coins } from "lucide-react"
import { calculatePirateThreshold } from "@/lib/game-data"

export default function VotingPage() {
  const router = useRouter()
  const [proposal, setProposal] = useState<Record<number, number>>({})
  const [votes, setVotes] = useState<Record<number, boolean | null>>({})
  const [bribes, setBribes] = useState<number[]>([])
  const [bribeAmounts, setBribeAmounts] = useState<Record<number, number>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalCoins, setTotalCoins] = useState(100)

  useEffect(() => {
    async function loadGameState() {
      setIsLoading(true)
      try {
        const state = await getGameState()
        if (state.proposal) {
          setProposal(state.proposal)
        }
        if (state.bribes) {
          setBribes(state.bribes)
        }
        if (state.bribeAmounts) {
          setBribeAmounts(state.bribeAmounts)
        }
        if (state.totalCoins) {
          setTotalCoins(state.totalCoins)
        }

        // Initialize votes with null (undecided)
        const initialVotes: Record<number, boolean | null> = {}
        pirates.forEach((pirate) => {
          initialVotes[pirate.id] = null
        })
        setVotes(initialVotes)
      } catch (error) {
        console.error("Failed to load game state:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadGameState()
  }, [])

  function handleVote(pirateId: number, vote: boolean) {
    // Captain can always vote
    if (pirateId === 1) {
      setVotes((prev) => ({
        ...prev,
        [pirateId]: vote,
      }))
      return
    }

    // For other pirates, check if they're bribed and if the proposal meets their threshold
    const pirate = pirates.find((p) => p.id === pirateId)
    if (!pirate) return

    const share = proposal[pirateId] || 0
    const isBribed = bribes.includes(pirateId)
    const threshold = calculatePirateThreshold(pirate, isBribed)

    if (isBribed) {
      if (share >= threshold) {
        setVotes((prev) => ({
          ...prev,
          [pirateId]: vote,
        }))
        setError(null)
      } else {
        setError(
          `${pirate.name} cannot be convinced to vote ${
            vote ? "yes" : "no"
          }. Their share (${share} coins) is below their threshold (${threshold} coins).`,
        )
      }
    } else {
      setError(`You can only influence the votes of bribed pirates.`)
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true)
    setError(null)

    try {
      // Make sure captain has voted
      if (votes[1] !== true && votes[1] !== false) {
        setError("As captain, you must cast your vote first!")
        setIsSubmitting(false)
        return
      }

      // Filter out null votes and prepare final votes
      const finalVotes: Record<number, boolean> = {}
      Object.entries(votes).forEach(([id, vote]) => {
        if (vote !== null) {
          finalVotes[Number(id)] = vote
        }
      })

      await submitVote(finalVotes)
      router.push("/results")
    } catch (error) {
      console.error("Failed to submit vote:", error)
      setError("Failed to submit votes. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Calculate total bribe amount
  const totalBribeAmount = Object.values(bribeAmounts).reduce((sum, amount) => sum + amount, 0)

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md border-amber-500/50 bg-black/80 text-white">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <p className="text-amber-500">Loading proposal data...</p>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-amber-500">Vote on the Proposal</CardTitle>
          <p className="text-gray-400">The captain has proposed a split. Will you accept or reject?</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="border-red-500 bg-red-500/10 text-red-500">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="rounded-md bg-amber-500/10 p-4">
            <h3 className="mb-2 text-lg font-bold text-amber-500">Proposed Split:</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {pirates.map((pirate) => (
                <div key={pirate.id} className="rounded bg-black/50 p-2 text-center">
                  <p className="text-sm font-semibold text-amber-500">{pirate.name}</p>
                  <p className="text-lg font-bold">{proposal[pirate.id] || 0} coins</p>
                </div>
              ))}
            </div>
          </div>

          {bribes.length > 0 && (
            <div className="rounded-md bg-amber-500/10 p-4">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-amber-500" />
                <h3 className="text-lg font-bold text-amber-500">Bribes:</h3>
              </div>
              <p className="mb-2 text-sm text-gray-400">
                You've spent {totalBribeAmount} coins on bribes to influence these pirates:
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                {bribes.map((pirateId) => {
                  const pirate = pirates.find((p) => p.id === pirateId)
                  if (!pirate) return null
                  return (
                    <div key={pirateId} className="rounded bg-black/50 p-2 text-center">
                      <p className="text-sm font-semibold text-amber-500">{pirate.name}</p>
                      <p className="text-lg font-bold">{bribeAmounts[pirateId] || 5} coins</p>
                      <p className="text-xs text-gray-400">
                        Threshold reduced by {Math.round((1 - (bribeAmounts[pirateId] || 5) / 10) * 100)}%
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pirates.map((pirate) => {
              const pirateShare = proposal[pirate.id] || 0
              const isBribed = bribes.includes(pirate.id)
              const threshold = calculatePirateThreshold(pirate, isBribed)
              const isShareSufficient = pirateShare >= threshold

              return (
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

                    {isBribed && (
                      <div className="absolute -right-1 -top-1 rounded-full bg-amber-500 p-1">
                        <span className="text-xs text-black">💰</span>
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-amber-500">{pirate.name}</h3>

                  {pirate.id === 1 ? (
                    <div className="mt-2 w-full">
                      <div className="mb-2 rounded-full bg-amber-500/20 px-3 py-1 text-center text-xs text-amber-500">
                        Captain (You)
                      </div>
                      <div className="flex w-full justify-center space-x-2">
                        <Button
                          size="sm"
                          variant={votes[pirate.id] === true ? "default" : "outline"}
                          className={
                            votes[pirate.id] === true
                              ? "bg-green-600 hover:bg-green-700"
                              : "border-green-600 text-green-600 hover:bg-green-600/20"
                          }
                          onClick={() => handleVote(pirate.id, true)}
                        >
                          <Check className="mr-1 h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant={votes[pirate.id] === false ? "default" : "outline"}
                          className={
                            votes[pirate.id] === false
                              ? "bg-red-600 hover:bg-red-700"
                              : "border-red-600 text-red-600 hover:bg-red-600/20"
                          }
                          onClick={() => handleVote(pirate.id, false)}
                        >
                          <X className="mr-1 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full space-y-2">
                      <div
                        className={`rounded-full px-3 py-1 text-center text-xs ${
                          isShareSufficient ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                        }`}
                      >
                        {isShareSufficient
                          ? `Satisfied (${pirateShare}/${threshold} coins)`
                          : `Unsatisfied (${pirateShare}/${threshold} coins)`}
                      </div>

                      {isBribed && (
                        <div className="flex w-full justify-center space-x-2">
                          <Button
                            size="sm"
                            variant={votes[pirate.id] === true ? "default" : "outline"}
                            className={
                              votes[pirate.id] === true
                                ? "bg-green-600 hover:bg-green-700"
                                : "border-green-600 text-green-600 hover:bg-green-600/20"
                            }
                            onClick={() => handleVote(pirate.id, true)}
                            disabled={!isShareSufficient}
                          >
                            <Check className="mr-1 h-4 w-4" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant={votes[pirate.id] === false ? "default" : "outline"}
                            className={
                              votes[pirate.id] === false
                                ? "bg-red-600 hover:bg-red-700"
                                : "border-red-600 text-red-600 hover:bg-red-600/20"
                            }
                            onClick={() => handleVote(pirate.id, false)}
                            disabled={!isShareSufficient}
                          >
                            <X className="mr-1 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex justify-center pt-4">
            <Button
              onClick={handleSubmit}
              className="bg-amber-500 text-black hover:bg-amber-600"
              size="lg"
              disabled={isSubmitting || votes[1] === null}
            >
              {isSubmitting ? "Submitting..." : "Submit Votes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
