import { Stack, useLocalSearchParams } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Avatar } from '../../components/Avatar'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchCharacter } from '../../services/hogwartsApi'
import { useFavoritesStore } from '../../store/favoritesStore'
import { colors } from '../../theme/colors'
import {
  ancestryLabel,
  colorLabel,
  formatBirth,
  formatWand,
  genderLabel,
  houseEmoji,
  houseLabel,
  isFavorite,
  roleLabel,
  speciesLabel,
} from '../../utils/hogwarts'

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  )
}

export default function CharacterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(() => fetchCharacter(id ?? ''), [id], !!id)

  if (loading) return <LoadingState label="Carregando personagem…" />
  if (error || !data) return <ErrorState message={error ?? 'Personagem não encontrado.'} onRetry={reload} />

  const fav = isFavorite(favorites, 'character', data.id)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: data.name }} />
      <View style={styles.hero}>
        <Avatar name={data.name} image={data.image} house={data.house} style={styles.avatar} size="lg" />
        <View style={styles.heroBody}>
          <Text style={styles.name}>{data.name}</Text>
          <View style={styles.badges}>
            <Badge label={`${houseEmoji(data.house)} ${houseLabel(data.house)}`} tone="accent" />
            <Badge label={roleLabel(data)} />
            <Badge label={data.alive ? '💚 Vivo' : '💀 Falecido'} tone={data.alive ? 'success' : 'danger'} />
          </View>
        </View>
      </View>

      <Button
        label={fav ? '⭐ Remover dos favoritos' : '☆ Adicionar aos favoritos'}
        variant={fav ? 'secondary' : 'primary'}
        accessibilityLabel={fav ? `Remover ${data.name} dos favoritos` : `Adicionar ${data.name} aos favoritos`}
        onPress={() =>
          toggleFavorite({
            kind: 'character',
            id: data.id,
            name: data.name,
            image: data.image,
            subtitle: `${houseEmoji(data.house)} ${houseLabel(data.house)}`,
          })
        }
      />

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Informações</Text>
        <InfoRow label="Espécie" value={speciesLabel(data.species)} />
        <InfoRow label="Gênero" value={genderLabel(data.gender)} />
        <InfoRow label="Nascimento" value={formatBirth(data.dateOfBirth, null)} />
        <InfoRow label="Ancestralidade" value={ancestryLabel(data.ancestry)} />
        <InfoRow label="Olhos" value={colorLabel(data.eyeColour)} />
        <InfoRow label="Cabelo" value={colorLabel(data.hairColour)} />
        <InfoRow label="Patrono" value={data.patronus || 'Não informado'} />
        <InfoRow label="Varinha" value={formatWand(data.wand)} />
        <InfoRow label="Intérprete" value={data.actor || 'Não informado'} />
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Também conhecido como</Text>
        {data.alternateNames.length === 0 ? (
          <Text style={styles.muted}>Nenhum apelido registrado.</Text>
        ) : (
          <View style={styles.badges}>
            {data.alternateNames.map((n) => (
              <Badge key={n} label={n} tone="muted" />
            ))}
          </View>
        )}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 48 },
  hero: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  avatar: { width: 120, height: 150, borderRadius: 20 },
  heroBody: { flex: 1, gap: 8 },
  name: { color: colors.text, fontSize: 26, fontWeight: '900' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  section: { gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, paddingBottom: 8 },
  rowLabel: { color: colors.textMuted, fontSize: 14 },
  rowValue: { color: colors.text, fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  muted: { color: colors.textMuted, fontSize: 14 },
})
