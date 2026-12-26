import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { Character } from '../types'
import { houseEmoji, houseLabel, roleLabel } from '../utils/hogwarts'
import { Avatar } from './Avatar'

interface Props {
  character: Character
  favorite: boolean
  onPress: () => void
  onToggleFavorite: () => void
}

export function CharacterCard({ character, favorite, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${character.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <Avatar name={character.name} image={character.image} house={character.house} style={styles.avatar} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {character.name}
        </Text>
        <Text style={styles.house} numberOfLines={1}>
          {houseEmoji(character.house)} {houseLabel(character.house)}
        </Text>
        <Text style={styles.role} numberOfLines={1}>
          {roleLabel(character)}
          {character.actor ? ` · ${character.actor}` : ''}
        </Text>
      </View>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remover ${character.name} dos favoritos` : `Adicionar ${character.name} aos favoritos`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        style={styles.star}
      >
        <Text style={[styles.starText, !favorite && styles.starOff]}>{favorite ? '⭐' : '☆'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 10 },
  avatar: { width: 64, height: 76, borderRadius: 14 },
  body: { flex: 1, gap: 3, paddingRight: 30 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  house: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  role: { color: colors.textMuted, fontSize: 12 },
  star: { position: 'absolute', right: 10, top: 0, bottom: 0, justifyContent: 'center', width: 32, alignItems: 'center' },
  starText: { fontSize: 22, color: colors.accent },
  starOff: { color: colors.textMuted },
})
