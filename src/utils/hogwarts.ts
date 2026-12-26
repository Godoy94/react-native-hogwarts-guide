import type { Character, Favorite, FavoriteKind, RoleFilter, Spell } from '../types'

export const HOUSES = [
  { key: 'Gryffindor', label: 'Grifinória', emoji: '🦁' },
  { key: 'Slytherin', label: 'Sonserina', emoji: '🐍' },
  { key: 'Ravenclaw', label: 'Corvinal', emoji: '🦅' },
  { key: 'Hufflepuff', label: 'Lufa-Lufa', emoji: '🦡' },
] as const

const HOUSE_LABELS: Record<string, string> = Object.fromEntries(HOUSES.map((h) => [h.key, h.label]))
const HOUSE_EMOJIS: Record<string, string> = Object.fromEntries(HOUSES.map((h) => [h.key, h.emoji]))

export const houseLabel = (house: string) => HOUSE_LABELS[house] ?? 'Sem casa'
export const houseEmoji = (house: string) => HOUSE_EMOJIS[house] ?? '🏰'

const SPECIES: Record<string, string> = {
  human: 'Humano',
  ghost: 'Fantasma',
  goblin: 'Duende',
  owl: 'Coruja',
  centaur: 'Centauro',
  'house-elf': 'Elfo doméstico',
  giant: 'Gigante',
  'half-giant': 'Meio-gigante',
  werewolf: 'Lobisomem',
  cat: 'Gato',
  dog: 'Cachorro',
  acromantula: 'Acromântula',
  poltergeist: 'Pirraça',
  dragon: 'Dragão',
  hippogriff: 'Hipogrifo',
  'three-headed dog': 'Cão de três cabeças',
  vampire: 'Vampiro',
}

const ANCESTRY: Record<string, string> = {
  'pure-blood': 'Sangue puro',
  'half-blood': 'Mestiço',
  muggleborn: 'Nascido trouxa',
  muggle: 'Trouxa',
  squib: 'Squib',
  'half-veela': 'Meio-veela',
  'quarter-veela': 'Um quarto veela',
}

const GENDER: Record<string, string> = { male: 'Masculino', female: 'Feminino' }

const COLORS: Record<string, string> = {
  green: 'Verde',
  brown: 'Castanho',
  blue: 'Azul',
  grey: 'Cinza',
  gray: 'Cinza',
  black: 'Preto',
  red: 'Ruivo',
  blonde: 'Loiro',
  white: 'Branco',
  silver: 'Prateado',
  hazel: 'Avelã',
  yellow: 'Amarelo',
  bald: 'Careca',
  orange: 'Laranja',
  tawny: 'Fulvo',
  scarlet: 'Escarlate',
  sandy: 'Areia',
  dark: 'Escuro',
}

export const speciesLabel = (s: string) => SPECIES[s] ?? (s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Desconhecida')
export const ancestryLabel = (a: string) => ANCESTRY[a] ?? (a || 'Não informado')
export const genderLabel = (g: string) => GENDER[g] ?? (g || 'Não informado')
export const colorLabel = (c: string) => COLORS[c] ?? (c || 'Não informado')

export function roleLabel(c: Pick<Character, 'hogwartsStudent' | 'hogwartsStaff'>): string {
  if (c.hogwartsStaff) return 'Professor(a)'
  if (c.hogwartsStudent) return 'Estudante'
  return 'Outro'
}

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export interface CharacterFilters {
  query: string
  house: string | null
  role: RoleFilter
}

export function filterCharacters(list: Character[], filters: CharacterFilters): Character[] {
  const q = normalize(filters.query)
  return list.filter((c) => {
    if (filters.house !== null && c.house !== filters.house) return false
    if (filters.role === 'students' && !c.hogwartsStudent) return false
    if (filters.role === 'staff' && !c.hogwartsStaff) return false
    if (q && !normalize(c.name).includes(q) && !c.alternateNames.some((n) => normalize(n).includes(q)) && !normalize(c.actor).includes(q)) {
      return false
    }
    return true
  })
}

export function filterSpells(list: Spell[], query: string): Spell[] {
  const q = normalize(query)
  if (!q) return list
  return list.filter((s) => normalize(s.name).includes(q) || normalize(s.description).includes(q))
}

export function countByHouse(list: Character[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const c of list) counts[c.house] = (counts[c.house] ?? 0) + 1
  return counts
}

/** Agrupa feitiços pela letra inicial. */
export function groupByLetter<T extends { name: string }>(list: T[]): { letter: string; items: T[] }[] {
  const map = new Map<string, T[]>()
  for (const item of [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))) {
    const letter = normalize(item.name).charAt(0).toUpperCase() || '#'
    map.set(letter, [...(map.get(letter) ?? []), item])
  }
  return [...map.entries()].map(([letter, items]) => ({ letter, items }))
}

export function formatWand(wand: { wood: string; core: string; length: number | null }): string {
  const parts: string[] = []
  if (wand.wood) parts.push(`madeira de ${wand.wood}`)
  if (wand.core) parts.push(`núcleo de ${wand.core}`)
  if (wand.length) parts.push(`${String(wand.length).replace('.', ',')} polegadas`)
  return parts.length ? parts.join(', ') : 'Não informada'
}

export function formatBirth(date: string, year: number | null): string {
  if (date) {
    const [d, m, y] = date.split('-')
    if (d && m && y) return `${d}/${m}/${y}`
    return date
  }
  return year ? String(year) : 'Não informado'
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export const favoriteKey = (kind: FavoriteKind, id: string) => `${kind}:${id}`

export function isFavorite(favorites: Favorite[], kind: FavoriteKind, id: string): boolean {
  return favorites.some((f) => f.kind === kind && f.id === id)
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}
