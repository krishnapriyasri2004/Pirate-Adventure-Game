"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { pirates } from "@/lib/game-data"
import { getGameResults, resetGame, startNewGame } from "@/lib/actions"
import { Check, X, Skull, Trophy, RotateCcw, Home } from "lucide-react"

export default function ResultsPage() {
  const router = useRouter()
  const [results, setResults] = useState<{
    accepted: boolean
    votes: Record<number, boolean>
    eliminated: boolean
    nextCaptain: number | null
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isResetting, setIsResetting] = useState(false)

  useEffect(() => {
    async function loadResults() {
      try {
        const data = await getGameResults()
        setResults(data)
      } catch (error) {
        console.error("Failed to load results:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadResults()
  }, [])

  async function handleContinueAsNewCaptain() {
    setIsResetting(true)
    try {
      await resetGame()
      router.push("/welcome")
    } catch (error) {
      console.error("Failed to reset game:", error)
    } finally {
      setIsResetting(false)
    }
  }

  async function handleStartNewGame() {
    setIsResetting(true)
    try {
      await startNewGame()
      router.push("/welcome")
    } catch (error) {
      console.error("Failed to start new game:", error)
    } finally {
      setIsResetting(false)
    }
  }

  // Count votes
  const acceptCount = results ? Object.values(results.votes).filter((vote) => vote).length : 0
  const rejectCount = results ? Object.values(results.votes).filter((vote) => !vote).length : 0

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md border-amber-500/50 bg-black/80 text-white">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <p className="text-amber-500">Calculating results...</p>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-amber-500">
            {results?.accepted
              ? "Proposal Accepted!"
              : results?.eliminated
                ? "Captain Eliminated!"
                : "Proposal Rejected!"}
          </CardTitle>
          <div className="mx-auto mt-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/20">
            {results?.accepted ? (
              <Trophy className="h-10 w-10 text-amber-500" />
            ) : results?.eliminated ? (
              <Skull className="h-10 w-10 text-amber-500" />
            ) : (
              <X className="h-10 w-10 text-amber-500" />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-md bg-amber-500/10 p-4 text-center">
            <p className="text-lg text-amber-500">
              {results?.accepted
                ? "The crew has accepted your proposal! The treasure will be distributed as agreed."
                : results?.eliminated
                  ? "The crew has mutinied! You've been eliminated from the game."
                  : `The proposal was rejected, but you survived. ${pirates.find((p) => p.id === results?.nextCaptain)?.name} is now the captain.`}
            </p>
          </div>

          <div className="rounded-md bg-black/50 p-4">
            <h3 className="mb-2 text-center text-xl font-bold text-amber-500">Vote Tally</h3>
            <div className="flex justify-center gap-8">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-green-500">
                  <Check className="h-5 w-5" />
                  <span className="text-2xl font-bold">{acceptCount}</span>
                </div>
                <p className="text-sm text-gray-400">Accept</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-red-500">
                  <X className="h-5 w-5" />
                  <span className="text-2xl font-bold">{rejectCount}</span>
                </div>
                <p className="text-sm text-gray-400">Reject</p>
              </div>
            </div>
          </div>

          <h3 className="text-center text-xl font-bold text-amber-500">Voting Results</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pirates.map((pirate) => {
              const vote = results?.votes?.[pirate.id]
              return (
                <div
                  key={pirate.id}
                  className={`pirate-card flex flex-col items-center space-y-3 p-4 ${
                    pirate.id === 1 && !results?.eliminated ? "captain" : ""
                  } ${pirate.id === results?.nextCaptain ? "captain" : ""}`}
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

                  <div
                    className={`flex items-center rounded-full px-3 py-1 text-sm ${
                      vote ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                    }`}
                  >
                    {vote ? (
                      <>
                        <Check className="mr-1 h-4 w-4" />
                        Accepted
                      </>
                    ) : (
                      <>
                        <X className="mr-1 h-4 w-4" />
                        Rejected
                      </>
                    )}
                  </div>

                  {pirate.id === 1 && results?.eliminated && (
                    <div className="mt-1 rounded-full bg-red-500/20 px-3 py-1 text-xs text-red-500">Eliminated</div>
                  )}

                  {pirate.id === results?.nextCaptain && (
                    <div className="mt-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-500">
                      New Captain
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex flex-col justify-center gap-4 pt-4 sm:flex-row">
            {results?.eliminated ? (
              <>
                <Button
                  onClick={handleContinueAsNewCaptain}
                  className="bg-amber-500 text-black hover:bg-amber-600"
                  size="lg"
                  disabled={isResetting}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  {isResetting ? "Loading..." : "Continue as New Captain"}
                </Button>
                <Button
                  onClick={handleStartNewGame}
                  variant="outline"
                  className="border-amber-500 text-amber-500 hover:bg-amber-500/10"
                  size="lg"
                  disabled={isResetting}
                >
                  <Home className="mr-2 h-4 w-4" />
                  Start New Game
                </Button>
              </>
            ) : (
              <Button
                onClick={handleStartNewGame}
                className="bg-amber-500 text-black hover:bg-amber-600"
                size="lg"
                disabled={isResetting}
              >
                {isResetting ? "Loading..." : "Play Again"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
