import type { Character, Spell } from '../types'
import { ApiError, getJson } from './http'

export const API_URL = 'https://hp-api.onrender.com/api'
const SERVICE = 'Harry Potter API'

interface RawWand {
  wood?: string | null
  core?: string | null
  length?: number | string | null
}

export interface RawCharacter {
  id: string
  name: string
  alternate_names?: string[] | null
  species?: string | null
  gender?: string | null
  house?: string | null
  dateOfBirth?: string | null
  yearOfBirth?: number | null
  ancestry?: string | null
  eyeColour?: string | null
  hairColour?: string | null
  wand?: RawWand | null
  patronus?: string | null
  hogwartsStudent?: boolean
  hogwartsStaff?: boolean
  actor?: string | null
  alive?: boolean
  image?: string | null
}

export interface RawSpell {
  id: string
  name: string
  description?: string | null
}

const parseLength = (value: number | string | null | undefined): number | null => {
  if (value === null || value === undefined || value === '') return null
  const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

export function mapCharacter(raw: RawCharacter): Character {
  return {
    id: raw.id,
    name: raw.name,
    alternateNames: (raw.alternate_names ?? []).filter(Boolean),
    species: raw.species ?? '',
    gender: raw.gender ?? '',
    house: raw.house ?? '',
    dateOfBirth: raw.dateOfBirth || (raw.yearOfBirth ? String(raw.yearOfBirth) : ''),
    ancestry: raw.ancestry ?? '',
    eyeColour: raw.eyeColour ?? '',
    hairColour: raw.hairColour ?? '',
    wand: {
      wood: raw.wand?.wood ?? '',
      core: raw.wand?.core ?? '',
      length: parseLength(raw.wand?.length),
    },
    patronus: raw.patronus ?? '',
    hogwartsStudent: !!raw.hogwartsStudent,
    hogwartsStaff: !!raw.hogwartsStaff,
    actor: raw.actor ?? '',
    alive: raw.alive ?? true,
    image: raw.image ?? '',
  }
}

export const mapSpell = (raw: RawSpell): Spell => ({
  id: raw.id,
  name: raw.name,
  description: raw.description ?? '',
})

export async function fetchCharacters(): Promise<Character[]> {
  const data = await getJson<RawCharacter[]>(`${API_URL}/characters`, SERVICE)
  if (!Array.isArray(data)) throw new ApiError('Resposta inesperada da Harry Potter API.')
  return data.filter((c) => c && c.id && c.name).map(mapCharacter)
}

export async function fetchCharacter(id: string): Promise<Character> {
  const data = await getJson<RawCharacter[] | RawCharacter>(`${API_URL}/character/${encodeURIComponent(id)}`, SERVICE, 'Personagem não encontrado.')
  const raw = Array.isArray(data) ? data[0] : data
  if (!raw || !raw.id) throw new ApiError('Personagem não encontrado.')
  return mapCharacter(raw)
}

export async function fetchSpells(): Promise<Spell[]> {
  const data = await getJson<RawSpell[]>(`${API_URL}/spells`, SERVICE)
  if (!Array.isArray(data)) throw new ApiError('Resposta inesperada da Harry Potter API.')
  return data.filter((s) => s && s.id && s.name).map(mapSpell)
}
