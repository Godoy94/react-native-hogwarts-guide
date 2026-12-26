export const colors = {
  background: '#0e0b1a',
  surface: '#191430',
  surfaceAlt: '#241d44',
  border: '#372c63',
  text: '#f6f1ff',
  textMuted: '#b0a6d6',
  primary: '#d4a843',
  primarySoft: '#3d3113',
  onPrimary: '#1a1204',
  accent: '#e8c766',
  success: '#4ade80',
  successSoft: '#12361f',
  danger: '#fb7185',
  dangerSoft: '#451a2b',
  headerBackground: '#140f26',
} as const

export type Palette = typeof colors

export const houseColors: Record<string, { primary: string; secondary: string }> = {
  Gryffindor: { primary: '#ae0001', secondary: '#eeba30' },
  Slytherin: { primary: '#1a472a', secondary: '#aaaaaa' },
  Ravenclaw: { primary: '#0e1a40', secondary: '#946b2d' },
  Hufflepuff: { primary: '#ecb939', secondary: '#372e29' },
  '': { primary: '#4b3f72', secondary: '#b0a6d6' },
}
