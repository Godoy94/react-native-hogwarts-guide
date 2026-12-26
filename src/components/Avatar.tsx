import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { houseColors } from '../theme/colors'
import { initials } from '../utils/hogwarts'
import { RemoteImage } from './RemoteImage'

interface Props {
  name: string
  image: string
  house: string
  style?: StyleProp<ViewStyle>
  size?: 'sm' | 'lg'
}

/** Foto do personagem; quando a API não tem imagem, mostra as iniciais nas cores da casa. */
export function Avatar({ name, image, house, style, size = 'sm' }: Props) {
  const palette = houseColors[house] ?? houseColors['']
  if (image) {
    return <RemoteImage uri={image} label={name} style={style as never} fallback={initials(name)} />
  }
  return (
    <View style={[style, styles.box, { backgroundColor: palette.primary, borderColor: palette.secondary }]} accessibilityLabel={`${name} (sem foto)`}>
      <Text style={[styles.initials, { color: palette.secondary }, size === 'lg' && styles.large]}>{initials(name)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  initials: { fontSize: 30, fontWeight: '900' },
  large: { fontSize: 64 },
})
