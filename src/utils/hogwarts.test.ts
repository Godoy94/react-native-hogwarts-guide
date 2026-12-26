import type { Character, Spell } from '../types'
import {
  ancestryLabel,
  colorLabel,
  countByHouse,
  favoriteKey,
  filterCharacters,
  filterSpells,
  formatBirth,
  formatWand,
  groupByLetter,
  houseEmoji,
  houseLabel,
  initials,
  isFavorite,
  normalize,
  pluralize,
  roleLabel,
  speciesLabel,
} from './hogwarts'

const base = {
  alternateNames: [] as string[],
  species: 'human',
  gender: 'male',
  dateOfBirth: '',
  ancestry: '',
  eyeColour: '',
  hairColour: '',
  wand: { wood: '', core: '', length: null },
  patronus: '',
  hogwartsStudent: false,
  hogwartsStaff: false,
  actor: '',
  alive: true,
  image: '',
}

const chars: Character[] = [
  { ...base, id: '1', name: 'Harry Potter', alternateNames: ['The Boy Who Lived'], house: 'Gryffindor', hogwartsStudent: true, actor: 'Daniel Radcliffe' },
  { ...base, id: '2', name: 'Hermione Granger', house: 'Gryffindor', hogwartsStudent: true, actor: 'Emma Watson' },
  { ...base, id: '3', name: 'Draco Malfoy', house: 'Slytherin', hogwartsStudent: true },
  { ...base, id: '4', name: 'Severus Snape', house: 'Slytherin', hogwartsStaff: true },
  { ...base, id: '5', name: 'Rubeus Hagrid', house: 'Gryffindor', hogwartsStaff: true },
  { ...base, id: '6', name: 'Filius Flitwick', house: 'Ravenclaw', hogwartsStaff: true },
  { ...base, id: '7', name: 'Peeves', house: '' },
]

const spells: Spell[] = [
  { id: 'a', name: 'Lumos', description: 'Creates a beam of light' },
  { id: 'b', name: 'Accio', description: 'Summons objects' },
  { id: 'c', name: 'Alohomora', description: 'Unlocks objects' },
  { id: 'd', name: 'Nox', description: 'Extinguishes light' },
]

describe('rótulos em pt-BR', () => {
  it('traduz as casas', () => {
    expect(houseLabel('Gryffindor')).toBe('Grifinória')
    expect(houseLabel('Hufflepuff')).toBe('Lufa-Lufa')
    expect(houseLabel('')).toBe('Sem casa')
    expect(houseEmoji('Slytherin')).toBe('🐍')
    expect(houseEmoji('')).toBe('🏰')
  })

  it('traduz espécie, ancestralidade e cores', () => {
    expect(speciesLabel('house-elf')).toBe('Elfo doméstico')
    expect(speciesLabel('')).toBe('Desconhecida')
    expect(speciesLabel('phoenix')).toBe('Phoenix')
    expect(ancestryLabel('muggleborn')).toBe('Nascido trouxa')
    expect(ancestryLabel('')).toBe('Não informado')
    expect(colorLabel('green')).toBe('Verde')
  })

  it('descreve o papel em Hogwarts', () => {
    expect(roleLabel(chars[0])).toBe('Estudante')
    expect(roleLabel(chars[3])).toBe('Professor(a)')
    expect(roleLabel(chars[6])).toBe('Outro')
  })
})

describe('filterCharacters', () => {
  it('busca por nome, apelido e ator', () => {
    expect(filterCharacters(chars, { query: 'boy who', house: null, role: 'all' }).map((c) => c.name)).toEqual(['Harry Potter'])
    expect(filterCharacters(chars, { query: 'emma', house: null, role: 'all' }).map((c) => c.name)).toEqual(['Hermione Granger'])
    expect(filterCharacters(chars, { query: 'HERMIONE', house: null, role: 'all' })).toHaveLength(1)
  })

  it('filtra por casa, inclusive sem casa', () => {
    expect(filterCharacters(chars, { query: '', house: 'Slytherin', role: 'all' })).toHaveLength(2)
    expect(filterCharacters(chars, { query: '', house: '', role: 'all' }).map((c) => c.name)).toEqual(['Peeves'])
  })

  it('combina casa e papel', () => {
    expect(filterCharacters(chars, { query: '', house: 'Gryffindor', role: 'staff' }).map((c) => c.name)).toEqual(['Rubeus Hagrid'])
    expect(filterCharacters(chars, { query: '', house: null, role: 'students' })).toHaveLength(3)
  })

  it('conta personagens por casa', () => {
    expect(countByHouse(chars)).toEqual({ Gryffindor: 3, Slytherin: 2, Ravenclaw: 1, '': 1 })
  })
})

describe('feitiços', () => {
  it('busca por nome ou efeito', () => {
    expect(filterSpells(spells, 'accio').map((s) => s.name)).toEqual(['Accio'])
    expect(filterSpells(spells, 'light').map((s) => s.name)).toEqual(['Lumos', 'Nox'])
    expect(filterSpells(spells, '')).toHaveLength(4)
  })

  it('agrupa por letra inicial em ordem alfabética', () => {
    const groups = groupByLetter(spells)
    expect(groups.map((g) => g.letter)).toEqual(['A', 'L', 'N'])
    expect(groups[0].items.map((s) => s.name)).toEqual(['Accio', 'Alohomora'])
  })
})

describe('formatação', () => {
  it('formata a varinha', () => {
    expect(formatWand({ wood: 'holly', core: 'phoenix feather', length: 11 })).toBe('madeira de holly, núcleo de phoenix feather, 11 polegadas')
    expect(formatWand({ wood: 'vine', core: '', length: 10.75 })).toBe('madeira de vine, 10,75 polegadas')
    expect(formatWand({ wood: '', core: '', length: null })).toBe('Não informada')
  })

  it('formata a data de nascimento', () => {
    expect(formatBirth('31-07-1980', 1980)).toBe('31/07/1980')
    expect(formatBirth('', 1980)).toBe('1980')
    expect(formatBirth('', null)).toBe('Não informado')
  })

  it('gera iniciais e normaliza texto', () => {
    expect(initials('Harry James Potter')).toBe('HJ')
    expect(initials('Peeves')).toBe('P')
    expect(normalize('  Grifinória ')).toBe('grifinoria')
  })

  it('identifica favoritos e pluraliza', () => {
    const favs = [{ kind: 'spell' as const, id: 'a', name: 'Lumos', image: '', subtitle: '' }]
    expect(isFavorite(favs, 'spell', 'a')).toBe(true)
    expect(isFavorite(favs, 'character', 'a')).toBe(false)
    expect(favoriteKey('spell', 'a')).toBe('spell:a')
    expect(pluralize(1, 'feitiço', 'feitiços')).toBe('1 feitiço')
  })
})
