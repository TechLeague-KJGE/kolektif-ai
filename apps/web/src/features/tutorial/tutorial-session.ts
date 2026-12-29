export type TutorialSession = {
  automatic: boolean
  visited: Set<string>
}

// Hanya preferensi panduan, tanpa token, profil, atau data usaha.
const PREFIX = 'takita:tutorial:seen:'
const seenInMemory = new Set<string>()

export function beginTutorialSession(userId: string): TutorialSession {
  let seen = seenInMemory.has(userId)
  try {
    seen = seen || localStorage.getItem(`${PREFIX}${userId}`) !== null
    localStorage.setItem(`${PREFIX}${userId}`, '1')
  } catch {
    // Jika browser menolak penyimpanan, gunakan bantuan manual agar tidak berulang.
    seen = true
  }
  seenInMemory.add(userId)
  return { automatic: !seen, visited: new Set() }
}
