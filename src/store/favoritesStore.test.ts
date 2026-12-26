import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Favorite } from '../types'
import { STORAGE_KEY, useFavoritesStore } from './favoritesStore'

const harry: Favorite = { kind: 'character', id: 'hp-1', name: 'Harry Potter', image: 'harry.jpg', subtitle: '🦁 Grifinória' }
const lumos: Favorite = { kind: 'spell', id: 'hp-1', name: 'Lumos', image: '', subtitle: 'Creates a beam of light' }

beforeEach(async () => {
  useFavoritesStore.setState({ favorites: [] })
  await AsyncStorage.clear()
})

describe('favoritesStore', () => {
  it('adiciona e remove favoritos', () => {
    expect(useFavoritesStore.getState().toggleFavorite(harry)).toBe(true)
    expect(useFavoritesStore.getState().favorites).toEqual([harry])
    expect(useFavoritesStore.getState().toggleFavorite(harry)).toBe(false)
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('diferencia personagem e feitiço com o mesmo id', () => {
    useFavoritesStore.getState().toggleFavorite(harry)
    useFavoritesStore.getState().toggleFavorite(lumos)
    expect(useFavoritesStore.getState().favorites).toHaveLength(2)
    useFavoritesStore.getState().removeFavorite('spell', 'hp-1')
    expect(useFavoritesStore.getState().favorites).toEqual([harry])
  })

  it('coloca o mais recente primeiro e limpa tudo', () => {
    useFavoritesStore.getState().toggleFavorite(harry)
    useFavoritesStore.getState().toggleFavorite(lumos)
    expect(useFavoritesStore.getState().favorites[0]).toEqual(lumos)
    useFavoritesStore.getState().clearFavorites()
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useFavoritesStore.getState().toggleFavorite(harry)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('Harry Potter')
  })
})
