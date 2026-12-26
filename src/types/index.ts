export interface Wand {
  wood: string
  core: string
  length: number | null
}

export interface Character {
  id: string
  name: string
  alternateNames: string[]
  species: string
  gender: string
  house: string
  dateOfBirth: string
  ancestry: string
  eyeColour: string
  hairColour: string
  wand: Wand
  patronus: string
  hogwartsStudent: boolean
  hogwartsStaff: boolean
  actor: string
  alive: boolean
  image: string
}

export interface Spell {
  id: string
  name: string
  description: string
}

export type FavoriteKind = 'character' | 'spell'

export interface Favorite {
  kind: FavoriteKind
  id: string
  name: string
  image: string
  subtitle: string
}

export type RoleFilter = 'all' | 'students' | 'staff'
