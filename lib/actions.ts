"use server"

import { cookies } from "next/headers"
import { calculateNashEquilibrium, getNextCaptain } from "./game-data"

// In a real app, these would be stored in a database
// For this simplified version, we'll use cookies to maintain state

export async function login(username: string, password: string) {
  // In a real app, you would validate against a database
  // For this demo, we'll accept any non-empty username/password
  if (!username || !password) {
    return { success: false, error: "Username and password are required" }
  }

  // Set a cookie to simulate authentication
  cookies().set("user", username, {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  // Initialize game state
  cookies().set("currentCaptain", "1", {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  return { success: true }
}

export async function register(username: string, password: string) {
  // In a real app, you would store in a database
  // For this demo, we'll just validate
  if (!username || !password) {
    return { success: false, error: "Username and password are required" }
  }

  if (password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" }
  }

  return { success: true }
}

export async function setTheftAmount(amount: number) {
  cookies().set("totalCoins", amount.toString(), {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  return { success: true }
}

export async function getGameState() {
  const totalCoins = Number.parseInt(cookies().get("totalCoins")?.value || "100")
  const proposalCookie = cookies().get("proposal")?.value
  const proposal = proposalCookie ? JSON.parse(proposalCookie) : null
  const bribesCookie = cookies().get("bribes")?.value
  const bribes = bribesCookie ? JSON.parse(bribesCookie) : []
  const bribeAmountsCookie = cookies().get("bribeAmounts")?.value
  const bribeAmounts = bribeAmountsCookie ? JSON.parse(bribeAmountsCookie) : {}
  const currentCaptain = Number.parseInt(cookies().get("currentCaptain")?.value || "1")

  return {
    totalCoins,
    proposal,
    bribes,
    bribeAmounts,
    currentCaptain,
  }
}

export async function proposeSplit(shares: Record<number, number>) {
  cookies().set("proposal", JSON.stringify(shares), {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  return { success: true }
}

export async function submitBribes(
  pirateIds: number[],
  bribeAmounts: Record<number, number>,
  remainingCaptainShare: number,
) {
  cookies().set("bribes", JSON.stringify(pirateIds), {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  cookies().set("bribeAmounts", JSON.stringify(bribeAmounts), {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  // Update the captain's share after bribes
  const proposalCookie = cookies().get("proposal")?.value
  if (proposalCookie) {
    const proposal = JSON.parse(proposalCookie)
    proposal[1] = remainingCaptainShare
    cookies().set("proposal", JSON.stringify(proposal), {
      httpOnly: true,
      maxAge: 60 * 60 * 24, // 1 day
    })
  }

  return { success: true }
}

// Updated to accept player votes for multiple pirates
export async function submitVote(playerVotes: Record<number, boolean>) {
  // Get current game state
  const { proposal, bribes, bribeAmounts } = await getGameState()

  // Calculate AI votes for pirates that weren't voted for by the player
  const allVotes = calculateNashEquilibrium(proposal, bribes, playerVotes)

  // Count votes
  let acceptCount = 0
  let rejectCount = 0

  Object.entries(allVotes).forEach(([id, vote]) => {
    if (vote) acceptCount++
    else rejectCount++
  })

  const accepted = acceptCount > rejectCount
  const eliminated = !accepted
  const currentCaptainId = Number.parseInt(cookies().get("currentCaptain")?.value || "1")
  const nextCaptain = eliminated ? getNextCaptain(currentCaptainId) : null

  // Store results
  cookies().set(
    "results",
    JSON.stringify({
      accepted,
      votes: allVotes,
      eliminated,
      nextCaptain,
    }),
    {
      httpOnly: true,
      maxAge: 60 * 60 * 24, // 1 day
    },
  )

  // If captain is eliminated, update the current captain
  if (eliminated && nextCaptain) {
    cookies().set("currentCaptain", nextCaptain.toString(), {
      httpOnly: true,
      maxAge: 60 * 60 * 24, // 1 day
    })
  }

  return { success: true }
}

export async function getGameResults() {
  const resultsCookie = cookies().get("results")?.value

  if (!resultsCookie) {
    // Default results if none exist
    return {
      accepted: false,
      votes: { 1: true, 2: false, 3: false, 4: false, 5: false },
      eliminated: true,
      nextCaptain: 2,
    }
  }

  return JSON.parse(resultsCookie)
}

export async function resetGame() {
  // Don't delete currentCaptain to maintain the captain progression
  cookies().delete("totalCoins")
  cookies().delete("proposal")
  cookies().delete("bribes")
  cookies().delete("bribeAmounts")
  cookies().delete("results")

  return { success: true }
}

export async function startNewGame() {
  // Reset everything including the captain
  cookies().delete("currentCaptain")
  cookies().delete("totalCoins")
  cookies().delete("proposal")
  cookies().delete("bribes")
  cookies().delete("bribeAmounts")
  cookies().delete("results")

  // Set captain back to 1
  cookies().set("currentCaptain", "1", {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  return { success: true }
}
