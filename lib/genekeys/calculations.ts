// Gene Keys calculation utilities
// Based on the Gene Keys system by Richard Rudd

export interface GeneKeysData {
  life_purpose: string
  evolution: string
  radiance: string
  purpose_gate: number
  evolution_gate: number
  radiance_gate: number
  activation_sequence: {
    shadow: string
    gift: string
    siddhi: string
  }
}

interface GeneKey {
  gate: number
  shadow: string
  gift: string
  siddhi: string
}

// Simplified Gene Keys mapping (subset for demo)
// In production, include all 64 Gene Keys with full descriptions
const GENE_KEYS: Record<number, GeneKey> = {
  1: {
    gate: 1,
    shadow: 'Entropy',
    gift: 'Freshness',
    siddhi: 'Beauty',
  },
  2: {
    gate: 2,
    shadow: 'Dislocation',
    gift: 'Orientation',
    siddhi: 'Unity',
  },
  3: {
    gate: 3,
    shadow: 'Chaos',
    gift: 'Innovation',
    siddhi: 'Innocence',
  },
  7: {
    gate: 7,
    shadow: 'Division',
    gift: 'Guidance',
    siddhi: 'Virtue',
  },
  13: {
    gate: 13,
    shadow: 'Discord',
    gift: 'Discernment',
    siddhi: 'Empathy',
  },
  25: {
    gate: 25,
    shadow: 'Constriction',
    gift: 'Acceptance',
    siddhi: 'Universal Love',
  },
  26: {
    gate: 26,
    shadow: 'Pride',
    gift: 'Artfulness',
    siddhi: 'Invisibility',
  },
  31: {
    gate: 31,
    shadow: 'Arrogance',
    gift: 'Leadership',
    siddhi: 'Humility',
  },
  46: {
    gate: 46,
    shadow: 'Seriousness',
    gift: 'Delight',
    siddhi: 'Ecstasy',
  },
  51: {
    gate: 51,
    shadow: 'Agitation',
    gift: 'Initiative',
    siddhi: 'Awakening',
  },
  55: {
    gate: 55,
    shadow: 'Victimization',
    gift: 'Freedom',
    siddhi: 'Freedom',
  },
  64: {
    gate: 64,
    shadow: 'Confusion',
    gift: 'Imagination',
    siddhi: 'Illumination',
  },
}

// Calculate Gene Keys from birth data
export function calculateGeneKeys(
  birthDate: string,
  birthTime: string
): GeneKeysData {
  const date = new Date(birthDate)
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  )

  // Calculate gates based on birth data
  // In production, this would use the same astrological calculations as Human Design
  const purposeGate = (dayOfYear % 64) + 1
  const evolutionGate = ((dayOfYear + 88) % 64) + 1 // ~88 days before birth
  const radianceGate = ((dayOfYear * 2) % 64) + 1

  // Get Gene Key data (with fallbacks)
  const purposeKey = GENE_KEYS[purposeGate] || GENE_KEYS[1]
  const evolutionKey = GENE_KEYS[evolutionGate] || GENE_KEYS[2]
  const radianceKey = GENE_KEYS[radianceGate] || GENE_KEYS[3]

  return {
    life_purpose: `${purposeKey.gift} (Gate ${purposeGate})`,
    evolution: `${evolutionKey.gift} (Gate ${evolutionGate})`,
    radiance: `${radianceKey.gift} (Gate ${radianceGate})`,
    purpose_gate: purposeGate,
    evolution_gate: evolutionGate,
    radiance_gate: radianceGate,
    activation_sequence: {
      shadow: purposeKey.shadow,
      gift: purposeKey.gift,
      siddhi: purposeKey.siddhi,
    },
  }
}

// Get detailed description for a Gene Key
export function getGeneKeyDescription(gate: number): string {
  const key = GENE_KEYS[gate]
  if (!key) return 'Gene Key data not available'

  return `
Shadow: ${key.shadow} - The challenge state that seeks transformation
Gift: ${key.gift} - The empowered state of consciousness
Siddhi: ${key.siddhi} - The highest state of enlightenment
  `.trim()
}

// Note for production: Include complete Gene Keys database with:
// 1. All 64 Gene Keys with full descriptions
// 2. Programming partners
// 3. Venus Sequence
// 4. Pearl Sequence
// 5. Complete contemplations and teachings
