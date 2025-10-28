export interface Pirate {
  id: number
  name: string
  power: number
  greed: number
}

export const pirates: Pirate[] = [
  {
    id: 1,
    name: "Captain Blackbeard",
    power: 10,
    greed: 8,
  },
  {
    id: 2,
    name: "One-Eyed Jack",
    power: 8,
    greed: 7,
  },
  {
    id: 3,
    name: "Redbeard",
    power: 7,
    greed: 6,
  },
  {
    id: 4,
    name: "Salty Sam",
    power: 5,
    greed: 4,
  },
  {
    id: 5,
    name: "Scurvy Pete",
    power: 3,
    greed: 3,
  },
]

// Calculate the threshold for a pirate to accept a proposal
export function calculatePirateThreshold(pirate: Pirate, isBribed: boolean): number {
  // Base threshold based on pirate's greed
  const baseThreshold = 10 + pirate.greed * 2

  // Bribed pirates have a lower threshold
  return isBribed ? Math.round(baseThreshold * 0.7) : baseThreshold
}

// Game theory logic for Nash equilibrium
export function calculateNashEquilibrium(
  proposal: Record<number, number>,
  bribes: number[],
  playerVotes: Record<number, boolean> = {},
): Record<number, boolean> {
  const votes: Record<number, boolean> = { ...playerVotes }

  // For each pirate that hasn't been voted for by the player
  pirates.forEach((pirate) => {
    // Skip if player already voted for this pirate
    if (votes[pirate.id] !== undefined) return

    const share = proposal[pirate.id] || 0
    const isBribed = bribes.includes(pirate.id)
    const threshold = calculatePirateThreshold(pirate, isBribed)

    // Vote yes if share meets or exceeds threshold
    votes[pirate.id] = share >= threshold
  })

  return votes
}

// Get the next captain in line after elimination
export function getNextCaptain(currentCaptainId: number): number | null {
  const currentIndex = pirates.findIndex((p) => p.id === currentCaptainId)
  if (currentIndex === -1 || currentIndex === pirates.length - 1) {
    return null // No next captain
  }
  return pirates[currentIndex + 1].id
}
