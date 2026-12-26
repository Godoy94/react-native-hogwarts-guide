import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { CharacterCard } from '../components/CharacterCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchCharacters } from '../services/hogwartsApi'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors, houseColors } from '../theme/colors'
import type { RoleFilter } from '../types'
import { countByHouse, filterCharacters, HOUSES, houseEmoji, houseLabel, isFavorite, pluralize } from '../utils/hogwarts'

const ROLES: { key: RoleFilter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'students', label: 'Estudantes' },
  { key: 'staff', label: 'Professores' },
]

export default function CharactersScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(fetchCharacters, [])

  const [query, setQuery] = useState('')
  const [house, setHouse] = useState<string | null>(null)
  const [role, setRole] = useState<RoleFilter>('all')

  const all = useMemo(() => data ?? [], [data])
  const counts = useMemo(() => countByHouse(all), [all])
  const visible = useMemo(() => filterCharacters(all, { query, house, role }), [all, query, house, role])
  const hasFilters = !!query || house !== null || role !== 'all'

  const clearFilters = () => {
    setQuery('')
    setHouse(null)
    setRole('all')
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        initialNumToRender={12}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="characters" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Bem-vindo a Hogwarts</Text>
              <Text style={styles.heroText}>Escolha uma casa, encontre bruxos e bruxas e monte sua coleção de favoritos.</Text>
            </View>
            <View style={styles.houses}>
              {HOUSES.map((h) => {
                const selected = house === h.key
                const palette = houseColors[h.key]
                return (
                  <Pressable
                    key={h.key}
                    onPress={() => setHouse(selected ? null : h.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`Casa ${h.label}`}
                    accessibilityState={{ selected }}
                    style={[styles.houseCard, { borderColor: selected ? colors.primary : colors.border }, selected && { backgroundColor: palette.primary }]}
                  >
                    <Text style={styles.houseEmoji}>{h.emoji}</Text>
                    <Text style={styles.houseName}>{h.label}</Text>
                    <Text style={styles.houseCount}>{counts[h.key] ?? 0}</Text>
                  </Pressable>
                )
              })}
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar por nome, apelido ou ator…" />
            <View style={styles.chips}>
              <Chip label="Todas as casas" selected={house === null} onPress={() => setHouse(null)} />
              <Chip label="Sem casa" selected={house === ''} onPress={() => setHouse(house === '' ? null : '')} />
              {ROLES.map((r) => (
                <Chip key={r.key} label={r.label} selected={role === r.key} onPress={() => setRole(r.key)} />
              ))}
            </View>
            {!loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {pluralize(visible.length, 'personagem', 'personagens')}
                {house !== null ? ` · ${houseLabel(house)}` : ''}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <CharacterCard
            character={item}
            favorite={isFavorite(favorites, 'character', item.id)}
            onPress={() => router.push({ pathname: '/character/[id]', params: { id: item.id } })}
            onToggleFavorite={() =>
              toggleFavorite({
                kind: 'character',
                id: item.id,
                name: item.name,
                image: item.image,
                subtitle: `${houseEmoji(item.house)} ${houseLabel(item.house)}`,
              })
            }
          />
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando personagens… (a API pode levar alguns segundos para acordar)" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="🏰"
              title="Nenhum personagem encontrado"
              hint={hasFilters ? 'Tente outro nome ou remova os filtros.' : 'A API não retornou personagens.'}
              actionLabel={hasFilters ? 'Limpar filtros' : 'Recarregar'}
              onAction={hasFilters ? clearFilters : reload}
            />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  houses: { flexDirection: 'row', gap: 8 },
  houseCard: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 10, borderRadius: 16, borderWidth: 1.5, backgroundColor: colors.surface },
  houseEmoji: { fontSize: 24 },
  houseName: { color: colors.text, fontSize: 12, fontWeight: '800' },
  houseCount: { color: colors.textMuted, fontSize: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
})
