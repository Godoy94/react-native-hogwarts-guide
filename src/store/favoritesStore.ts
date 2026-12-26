import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Favorite } from '../types'

export const STORAGE_KEY = 'hogwarts-guide:favorites:v1'

interface State {
  favorites: Favorite[]
}

interface Actions {
  /** Adiciona ou remove dos favoritos. Retorna true se passou a ser favorito. */
  toggleFavorite: (favorite: Favorite) => boolean
  removeFavorite: (kind: Favorite['kind'], id: string) => void
  clearFavorites: () => void
}

export type FavoritesStore = State & Actions

const same = (a: Pick<Favorite, 'kind' | 'id'>, kind: Favorite['kind'], id: string) => a.kind === kind && a.id === id

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favorites: [],

      toggleFavorite: (favorite) => {
        const { favorites } = get()
        if (favorites.some((f) => same(f, favorite.kind, favorite.id))) {
          set({ favorites: favorites.filter((f) => !same(f, favorite.kind, favorite.id)) })
          return false
        }
        set({ favorites: [favorite, ...favorites] })
        return true
      },

      removeFavorite: (kind, id) => set((s) => ({ favorites: s.favorites.filter((f) => !same(f, kind, id)) })),

      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
