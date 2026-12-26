import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { RemoteImage } from '../components/RemoteImage'
import { Badge, Button, Chip, MessageState } from '../components/ui'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import type { FavoriteKind } from '../types'
import { pluralize } from '../utils/hogwarts'

type Filter = 'all' | FavoriteKind

export default function FavoritesScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const removeFavorite = useFavoritesStore((s) => s.removeFavorite)
  const clearFavorites = useFavoritesStore((s) => s.clearFavorites)
  const [filter, setFilter] = useState<Filter>('all')
  const [confirmClear, setConfirmClear] = useState(false)

  const visible = favorites.filter((f) => filter === 'all' || f.kind === filter)

  return (
    <View style={styles.screen}>
      <FlatList
        data={visible}
        keyExtractor={(item) => `${item.kind}:${item.id}`}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="favorites" />
            <Text style={styles.title}>Seus favoritos</Text>
            <Text style={styles.hint}>
              {favorites.length === 0 ? 'Salvos no aparelho com AsyncStorage.' : `${pluralize(favorites.length, 'favorito salvo', 'favoritos salvos')} no aparelho.`}
            </Text>
            {favorites.length > 0 ? (
              <View style={styles.chips}>
                <Chip label="Todos" selected={filter === 'all'} onPress={() => setFilter('all')} />
                <Chip label="Personagens" emoji="🧙" selected={filter === 'character'} onPress={() => setFilter('character')} />
                <Chip label="Feitiços" emoji="✨" selected={filter === 'spell'} onPress={() => setFilter('spell')} />
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => (item.kind === 'character' ? router.push({ pathname: '/character/[id]', params: { id: item.id } }) : router.replace('/spells'))}
            accessibilityRole="button"
            accessibilityLabel={`Abrir ${item.name}`}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
          >
            {item.kind === 'character' && item.image ? (
              <RemoteImage uri={item.image} label={item.name} style={styles.image} fallback="🧙" />
            ) : (
              <View style={[styles.image, styles.placeholder]}>
                <Text style={styles.placeholderText}>{item.kind === 'spell' ? '✨' : '🧙'}</Text>
              </View>
            )}
            <View style={styles.body}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                {item.subtitle}
              </Text>
              <Badge label={item.kind === 'character' ? 'Personagem' : 'Feitiço'} tone="accent" />
            </View>
            <Pressable
              onPress={() => removeFavorite(item.kind, item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remover ${item.name} dos favoritos`}
              hitSlop={8}
              style={styles.remove}
            >
              <Text style={styles.removeText}>✕</Text>
            </Pressable>
          </Pressable>
        )}
        ListEmptyComponent={
          favorites.length === 0 ? (
            <MessageState
              emoji="⭐"
              title="Nenhum favorito ainda"
              hint="Toque na estrela de um personagem ou feitiço para salvá-lo aqui."
              actionLabel="Explorar personagens"
              onAction={() => router.replace('/')}
            />
          ) : (
            <MessageState emoji="🔍" title="Nada neste filtro" hint="Escolha outro tipo de favorito." actionLabel="Ver todos" onAction={() => setFilter('all')} />
          )
        }
        ListFooterComponent={
          favorites.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Remover todos os favoritos?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearFavorites()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar favoritos" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 },
  image: { width: 64, height: 64, borderRadius: 14 },
  placeholder: { backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontSize: 26 },
  body: { flex: 1, gap: 4, paddingRight: 24 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 13 },
  remove: { position: 'absolute', right: 12, top: 12 },
  removeText: { color: colors.textMuted, fontSize: 16 },
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
