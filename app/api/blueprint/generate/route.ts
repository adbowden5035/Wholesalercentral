import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { geocodeLocation } from '@/lib/mapbox/geocoding'
import { calculateAstrologyData } from '@/lib/astrology/calculations'
import { calculateHumanDesign } from '@/lib/humandesign/calculations'
import { calculateGeneKeys } from '@/lib/genekeys/calculations'
import { generateCompletion, getBlueprintSystemPrompt } from '@/lib/openai/prompts'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get request data
    const { birth_date, birth_time, birth_place } = await request.json()

    // Validate inputs
    if (!birth_date || !birth_time || !birth_place) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if blueprint already exists
    const { data: existing } = await supabase
      .from('soul_blueprints')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'Blueprint already exists. Please delete the existing one first.' },
        { status: 400 }
      )
    }

    // Geocode birth place
    const locationData = await geocodeLocation(birth_place)

    // Calculate Astrology
    const astrologyData = calculateAstrologyData(
      birth_date,
      birth_time,
      locationData.latitude,
      locationData.longitude
    )

    // Calculate Human Design
    const humanDesignData = calculateHumanDesign(
      birth_date,
      birth_time,
      locationData.latitude,
      locationData.longitude
    )

    // Calculate Gene Keys
    const geneKeysData = calculateGeneKeys(birth_date, birth_time)

    // Generate AI-powered content
    const blueprintPrompt = `
Generate a personalized Soul Blueprint for someone with this cosmic profile:

**Astrology:**
- Sun Sign: ${astrologyData.sun_sign}
- Moon Sign: ${astrologyData.moon_sign}
- Rising Sign: ${astrologyData.rising_sign}

**Human Design:**
- Type: ${humanDesignData.type}
- Strategy: ${humanDesignData.strategy}
- Authority: ${humanDesignData.authority}
- Profile: ${humanDesignData.profile}

**Gene Keys:**
- Life Purpose: ${geneKeysData.life_purpose}
- Evolution: ${geneKeysData.evolution}
- Radiance: ${geneKeysData.radiance}

Create a comprehensive blueprint with:

1. **Sacred Manifesto**: A powerful 2-3 paragraph personal mission statement that integrates their cosmic gifts
2. **Pillars of Power**: 5 core strengths based on their profile
3. **Growth Practices**: 5 specific practices aligned with their type and strategy
4. **Affirmations**: 5 personalized affirmations

Return as JSON with this structure:
{
  "sacred_manifesto": "...",
  "pillars_of_power": ["...", "...", ...],
  "growth_practices": ["...", "...", ...],
  "affirmations": ["...", "...", ...]
}
`

    const aiContent = await generateCompletion(
      blueprintPrompt,
      getBlueprintSystemPrompt()
    )

    let parsedContent
    try {
      parsedContent = JSON.parse(aiContent)
    } catch (e) {
      // Fallback if AI doesn't return valid JSON
      parsedContent = {
        sacred_manifesto:
          'Your unique cosmic blueprint reveals a path of transformation and purpose.',
        pillars_of_power: [
          'Authenticity',
          'Wisdom',
          'Courage',
          'Compassion',
          'Vision',
        ],
        growth_practices: [
          'Daily meditation',
          'Journaling',
          'Creative expression',
          'Body movement',
          'Community connection',
        ],
        affirmations: [
          'I trust my inner guidance',
          'I embrace my unique gifts',
          'I am aligned with my purpose',
          'I honor my authentic self',
          'I create from a place of love',
        ],
      }
    }

    // Save to database
    const { data: blueprint, error } = await supabase
      .from('soul_blueprints')
      .insert({
        user_id: user.id,
        birth_date,
        birth_time,
        birth_place: locationData.place_name,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        timezone: locationData.timezone,
        sun_sign: astrologyData.sun_sign,
        moon_sign: astrologyData.moon_sign,
        rising_sign: astrologyData.rising_sign,
        astrology_data: astrologyData,
        human_design_type: humanDesignData.type,
        human_design_strategy: humanDesignData.strategy,
        human_design_authority: humanDesignData.authority,
        human_design_profile: humanDesignData.profile,
        human_design_data: humanDesignData,
        gene_keys_life_purpose: geneKeysData.life_purpose,
        gene_keys_evolution: geneKeysData.evolution,
        gene_keys_radiance: geneKeysData.radiance,
        gene_keys_data: geneKeysData,
        sacred_manifesto: parsedContent.sacred_manifesto,
        pillars_of_power: parsedContent.pillars_of_power,
        growth_practices: parsedContent.growth_practices,
        affirmations: parsedContent.affirmations,
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to save blueprint' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: blueprint,
    })
  } catch (error: any) {
    console.error('Blueprint generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
