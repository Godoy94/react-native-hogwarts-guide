import { fetchCharacter, fetchCharacters, fetchSpells, mapCharacter, mapSpell } from './hogwartsApi'
import { ApiError } from './http'

const harry = {
  id: 'hp-1',
  name: 'Harry Potter',
  alternate_names: ['The Boy Who Lived'],
  species: 'human',
  gender: 'male',
  house: 'Gryffindor',
  dateOfBirth: '31-07-1980',
  yearOfBirth: 1980,
  ancestry: 'half-blood',
  eyeColour: 'green',
  hairColour: 'black',
  wand: { wood: 'holly', core: 'phoenix tail feather', length: 11 },
  patronus: 'stag',
  hogwartsStudent: true,
  hogwartsStaff: false,
  actor: 'Daniel Radcliffe',
  alive: true,
  image: 'harry.jpg',
}

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapCharacter', () => {
  it('converte os campos da API', () => {
    const c = mapCharacter(harry)
    expect(c.alternateNames).toEqual(['The Boy Who Lived'])
    expect(c.wand).toEqual({ wood: 'holly', core: 'phoenix tail feather', length: 11 })
    expect(c.hogwartsStudent).toBe(true)
  })

  it('preenche valores ausentes e usa o ano quando não há data', () => {
    const c = mapCharacter({ id: 'x', name: 'Sem dados', dateOfBirth: '', yearOfBirth: 1960, wand: { wood: null, core: null, length: '' } })
    expect(c.house).toBe('')
    expect(c.dateOfBirth).toBe('1960')
    expect(c.wand).toEqual({ wood: '', core: '', length: null })
    expect(c.alternateNames).toEqual([])
    expect(c.alive).toBe(true)
  })

  it('converte comprimento de varinha em texto', () => {
    expect(mapCharacter({ id: 'y', name: 'Y', wand: { length: '10,75' } }).wand.length).toBe(10.75)
  })

  it('mapeia feitiços sem descrição', () => {
    expect(mapSpell({ id: 's', name: 'Lumos' })).toEqual({ id: 's', name: 'Lumos', description: '' })
  })
})

describe('fetchCharacters', () => {
  it('busca e mapeia a lista', async () => {
    const fn = mockFetch([harry, { id: '', name: '' }])
    const list = await fetchCharacters()
    expect(fn).toHaveBeenCalledWith('https://hp-api.onrender.com/api/characters')
    expect(list).toHaveLength(1)
  })

  it('rejeita resposta inesperada', async () => {
    mockFetch({ erro: true })
    await expect(fetchCharacters()).rejects.toThrow(/inesperada/)
  })

  it('trata erro HTTP, limite e rede', async () => {
    mockFetch({}, { ok: false, status: 502 })
    await expect(fetchCharacters()).rejects.toThrow(/erro \(502\)/)
    mockFetch({}, { ok: false, status: 429 })
    await expect(fetchCharacters()).rejects.toThrow(/Aguarde/)
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('fail')) as unknown as typeof fetch
    await expect(fetchCharacters()).rejects.toThrow(/Sem conexão/)
  })
})

describe('fetchCharacter', () => {
  it('aceita a resposta em lista', async () => {
    const fn = mockFetch([harry])
    const c = await fetchCharacter('hp-1')
    expect(fn).toHaveBeenCalledWith('https://hp-api.onrender.com/api/character/hp-1')
    expect(c.name).toBe('Harry Potter')
  })

  it('informa quando não encontra', async () => {
    mockFetch([])
    await expect(fetchCharacter('nada')).rejects.toThrow('Personagem não encontrado.')
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchCharacter('nada')).rejects.toThrow(ApiError)
  })
})

describe('fetchSpells', () => {
  it('busca o grimório', async () => {
    const fn = mockFetch([{ id: 's1', name: 'Accio', description: 'Summons objects' }])
    const spells = await fetchSpells()
    expect(fn).toHaveBeenCalledWith('https://hp-api.onrender.com/api/spells')
    expect(spells[0].description).toBe('Summons objects')
  })

  it('rejeita resposta inesperada', async () => {
    mockFetch(null)
    await expect(fetchSpells()).rejects.toThrow(/inesperada/)
  })
})
