import { useMemo, useState } from 'react'
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchSpells } from '../services/hogwartsApi'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import { filterSpells, groupByLetter, isFavorite, pluralize } from '../utils/hogwarts'

export default function SpellsScreen() {
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(fetchSpells, [])
  const [query, setQuery] = useState('')

  const visible = useMemo(() => filterSpells(data ?? [], query), [data, query])
  const sections = useMemo(() => groupByLetter(visible).map((g) => ({ title: g.letter, data: g.items })), [visible])

  return (
    <View style={styles.screen}>
      <SectionList
        sections={loading || error ? [] : sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="spells" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Grimório de feitiços</Text>
              <Text style={styles.heroText}>Busque pelo nome do feitiço ou pelo efeito. Toque na estrela para guardar os seus preferidos.</Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar feitiço ou efeito…" />
            {!loading && !error ? <Text style={styles.count}>{pluralize(visible.length, 'feitiço', 'feitiços')}</Text> : null}
          </View>
        }
        renderSectionHeader={({ section }) => <Text style={styles.letter}>{section.title}</Text>}
        renderItem={({ item }) => {
          const fav = isFavorite(favorites, 'spell', item.id)
          return (
            <View style={styles.card}>
              <View style={styles.icon}>
                <Text style={styles.iconText}>✨</Text>
              </View>
              <View style={styles.body}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.desc}>{item.description || 'Efeito não informado.'}</Text>
              </View>
              <Pressable
                onPress={() => toggleFavorite({ kind: 'spell', id: item.id, name: item.name, image: '', subtitle: item.description })}
                accessibilityRole="button"
                accessibilityLabel={fav ? `Remover ${item.name} dos favoritos` : `Adicionar ${item.name} aos favoritos`}
                accessibilityState={{ selected: fav }}
                hitSlop={8}
                style={styles.star}
              >
                <Text style={[styles.starText, !fav && styles.starOff]}>{fav ? '⭐' : '☆'}</Text>
              </Pressable>
            </View>
          )
        }}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando grimório…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="📖"
              title="Nenhum feitiço encontrado"
              hint={query ? 'Tente outro termo de busca.' : 'A API não retornou feitiços.'}
              actionLabel={query ? 'Limpar busca' : 'Recarregar'}
              onAction={query ? () => setQuery('') : reload}
            />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 8, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  count: { color: colors.textMuted, fontSize: 13 },
  letter: { color: colors.accent, fontSize: 18, fontWeight: '900', marginTop: 8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 18 },
  body: { flex: 1, gap: 2, paddingRight: 28 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  desc: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  star: { position: 'absolute', right: 10, top: 0, bottom: 0, justifyContent: 'center', width: 32, alignItems: 'center' },
  starText: { fontSize: 22, color: colors.accent },
  starOff: { color: colors.textMuted },
})
