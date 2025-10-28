"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Coins } from "lucide-react"
import { setTheftAmount } from "@/lib/actions"

export default function TheftPage() {
  const router = useRouter()
  const [amount, setAmount] = useState<number>(100)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    try {
      await setTheftAmount(amount)
      router.push("/split")
    } catch (error) {
      console.error("Failed to set theft amount:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md border-amber-500/50 bg-black/80 text-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20">
            <Coins className="h-8 w-8 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-bold text-amber-500">Stolen Treasure</CardTitle>
          <p className="text-gray-400">How many gold coins were stolen in the heist?</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="amount">Coin Amount</Label>
              <Input
                id="amount"
                type="number"
                min={10}
                max={1000}
                value={amount}
                onChange={(e) => setAmount(Number.parseInt(e.target.value))}
                className="border-amber-500/30 bg-black/50 text-white"
              />
              <p className="text-xs text-gray-400">Enter a value between 10 and 1000 coins</p>
            </div>

            <div className="space-y-4">
              <div className="rounded-md bg-amber-500/10 p-4">
                <p className="text-sm text-amber-500">
                  The amount of gold will determine how complex the negotiations become. Choose wisely!
                </p>
              </div>

              <Button type="submit" className="w-full bg-amber-500 text-black hover:bg-amber-600" disabled={isLoading}>
                {isLoading ? "Processing..." : "Continue to Split"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
