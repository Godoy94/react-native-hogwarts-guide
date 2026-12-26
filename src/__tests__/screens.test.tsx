import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import CharactersScreen from '../app/index'
import SpellsScreen from '../app/spells'
import FavoritesScreen from '../app/favorites'
import CharacterDetailScreen from '../app/character/[id]'
import { useFavoritesStore } from '../store/favoritesStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: CharactersScreen,
  spells: SpellsScreen,
  favorites: FavoritesScreen,
  'character/[id]': CharacterDetailScreen,
}

const base = {
  alternate_names: [],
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

const harry = {
  ...base,
  id: 'hp-1',
  name: 'Harry Potter',
  alternate_names: ['The Boy Who Lived'],
  house: 'Gryffindor',
  dateOfBirth: '31-07-1980',
  ancestry: 'half-blood',
  eyeColour: 'green',
  hairColour: 'black',
  wand: { wood: 'holly', core: 'phoenix tail feather', length: 11 },
  patronus: 'stag',
  hogwartsStudent: true,
  actor: 'Daniel Radcliffe',
  image: 'harry.jpg',
}

const characters = [
  harry,
  { ...base, id: 'hp-2', name: 'Hermione Granger', house: 'Gryffindor', hogwartsStudent: true, gender: 'female' },
  { ...base, id: 'hp-3', name: 'Draco Malfoy', house: 'Slytherin', hogwartsStudent: true },
  { ...base, id: 'hp-4', name: 'Severus Snape', house: 'Slytherin', hogwartsStaff: true },
  { ...base, id: 'hp-5', name: 'Luna Lovegood', house: 'Ravenclaw', hogwartsStudent: true },
]

const spells = [
  { id: 's1', name: 'Accio', description: 'Summons objects' },
  { id: 's2', name: 'Lumos', description: 'Creates a beam of light' },
  { id: 's3', name: 'Nox', description: 'Extinguishes light' },
]

type Custom = { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: (url: string) => Custom) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    if (url.includes('/character/')) return { ok: true, status: 200, json: async () => [harry] }
    if (url.includes('/characters')) return { ok: true, status: 200, json: async () => characters }
    if (url.includes('/spells')) return { ok: true, status: 200, json: async () => spells }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useFavoritesStore.setState({ favorites: [] })
  routeFetch()
})

describe('tela de personagens', () => {
  it('lista personagens e mostra a contagem por casa', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Harry Potter')).toBeTruthy()
    expect(screen.getByText('5 personagens')).toBeTruthy()
    expect(screen.getByLabelText('Casa Grifinória')).toBeTruthy()
    expect(screen.getAllByText('🦁 Grifinória').length).toBeGreaterThan(0)
  })

  it('filtra pela casa escolhida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Harry Potter')
    await fireEvent.press(screen.getByLabelText('Casa Sonserina'))
    await waitFor(() => expect(screen.queryByText('Harry Potter')).toBeNull())
    expect(screen.getByText('Draco Malfoy')).toBeTruthy()
    expect(screen.getByText('2 personagens · Sonserina')).toBeTruthy()
  })

  it('filtra por papel e busca por nome', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Harry Potter')
    await fireEvent.press(screen.getByLabelText('Professores'))
    await waitFor(() => expect(screen.queryByText('Draco Malfoy')).toBeNull())
    expect(screen.getByText('Severus Snape')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Todos'))
    await fireEvent.changeText(screen.getByLabelText('Buscar por nome, apelido ou ator…'), 'luna')
    await waitFor(() => expect(screen.queryByText('Severus Snape')).toBeNull())
    expect(screen.getByText('Luna Lovegood')).toBeTruthy()
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Harry Potter')
    await fireEvent.changeText(screen.getByLabelText('Buscar por nome, apelido ou ator…'), 'voldemort')
    expect(await screen.findByText('Nenhum personagem encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar filtros'))
    expect(await screen.findByText('Harry Potter')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch((url) => (fail && url.endsWith('/characters') ? { body: {}, ok: false, status: 503 } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText(/respondeu com erro \(503\)/)).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Harry Potter')).toBeTruthy()
  })

  it('favorita pelo card e abre a ficha', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Harry Potter aos favoritos'))
    expect(useFavoritesStore.getState().favorites[0]?.name).toBe('Harry Potter')
    await fireEvent.press(screen.getByLabelText('Ver ficha de Hermione Granger'))
    expect(await screen.findByText('Informações')).toBeTruthy()
  })
})

describe('ficha do personagem', () => {
  it('mostra casa, nascimento, varinha e apelidos', async () => {
    await renderRouter(routes, { initialUrl: '/character/hp-1' })
    expect(await screen.findByText('31/07/1980')).toBeTruthy()
    expect(screen.getByText('Mestiço')).toBeTruthy()
    expect(screen.getByText('madeira de holly, núcleo de phoenix tail feather, 11 polegadas')).toBeTruthy()
    expect(screen.getByText('The Boy Who Lived')).toBeTruthy()
  })

  it('adiciona e remove dos favoritos', async () => {
    await renderRouter(routes, { initialUrl: '/character/hp-1' })
    await fireEvent.press(await screen.findByText('☆ Adicionar aos favoritos'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(1)
    await fireEvent.press(screen.getByText('⭐ Remover dos favoritos'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(0)
  })

  it('mostra erro quando não encontra o personagem', async () => {
    routeFetch((url) => (url.includes('/character/') ? { body: [] } : undefined))
    await renderRouter(routes, { initialUrl: '/character/nada' })
    expect(await screen.findByText('Personagem não encontrado.')).toBeTruthy()
  })
})

describe('grimório', () => {
  it('lista feitiços agrupados por letra', async () => {
    await renderRouter(routes, { initialUrl: '/spells' })
    expect(await screen.findByText('Accio')).toBeTruthy()
    expect(screen.getByText('3 feitiços')).toBeTruthy()
    expect(screen.getByText('A')).toBeTruthy()
    expect(screen.getByText('L')).toBeTruthy()
  })

  it('busca por efeito e favorita um feitiço', async () => {
    await renderRouter(routes, { initialUrl: '/spells' })
    await screen.findByText('Accio')
    await fireEvent.changeText(screen.getByLabelText('Buscar feitiço ou efeito…'), 'light')
    await waitFor(() => expect(screen.queryByText('Accio')).toBeNull())
    expect(screen.getByText('Lumos')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Adicionar Lumos aos favoritos'))
    expect(useFavoritesStore.getState().favorites[0]).toMatchObject({ kind: 'spell', name: 'Lumos' })
  })

  it('mostra estado vazio da busca', async () => {
    await renderRouter(routes, { initialUrl: '/spells' })
    await screen.findByText('Accio')
    await fireEvent.changeText(screen.getByLabelText('Buscar feitiço ou efeito…'), 'xyz')
    expect(await screen.findByText('Nenhum feitiço encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar busca'))
    expect(await screen.findByText('Accio')).toBeTruthy()
  })

  it('mostra erro ao falhar', async () => {
    routeFetch((url) => (url.includes('/spells') ? { body: {}, ok: false, status: 500 } : undefined))
    await renderRouter(routes, { initialUrl: '/spells' })
    expect(await screen.findByText(/respondeu com erro \(500\)/)).toBeTruthy()
  })
})

describe('favoritos', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })

  it('lista, filtra por tipo e remove', async () => {
    useFavoritesStore.setState({
      favorites: [
        { kind: 'spell', id: 's2', name: 'Lumos', image: '', subtitle: 'Creates a beam of light' },
        { kind: 'character', id: 'hp-1', name: 'Harry Potter', image: '', subtitle: '🦁 Grifinória' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('2 favoritos salvos no aparelho.')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Feitiços'))
    await waitFor(() => expect(screen.queryByText('Harry Potter')).toBeNull())
    await fireEvent.press(screen.getByLabelText('Remover Lumos dos favoritos'))
    expect(await screen.findByText('Nada neste filtro')).toBeTruthy()
  })

  it('limpa tudo com confirmação', async () => {
    useFavoritesStore.setState({ favorites: [{ kind: 'character', id: 'hp-1', name: 'Harry Potter', image: '', subtitle: '' }] })
    await renderRouter(routes, { initialUrl: '/favorites' })
    await fireEvent.press(await screen.findByText('Limpar favoritos'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })
})
