import { useWindowDimensions, StyleSheet } from 'react-native';

export const palette = {
  ink: '#241442',
  navy: '#04052d',
  paper: '#fffaff',
  gold: '#ffda70',
  lilac: '#d9c9ff',
  accent: '#6438ba',
  mint: '#73e6be',
};
export const fonts = { display: 'LilitaOne', body: 'Kodchasan' };
export const measures = { max: 1080, text: 580, radius: 24, target: 48 };

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 760;
  const compact = height < 700;
  const gutter = width < 420 ? 14 : wide ? 32 : 20;
  return {
    width,
    height,
    wide,
    compact,
    gutter,
    gap: compact ? 12 : wide ? 24 : 18,
    content: Math.min(measures.max, width - 2 * gutter),
    title: Math.round(Math.min(wide ? 68 : 48, width * 0.099, height * 0.078)),
    art: Math.min(width * 0.66, height * 0.32, 340),
  };
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' },
  stack: { alignItems: 'center', justifyContent: 'center', gap: 14, width: '100%' },
  text: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: palette.paper,
    textAlign: 'center',
    maxWidth: measures.text,
  },
  mode: { color: palette.gold, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  title: { fontFamily: fonts.display, color: palette.paper, textAlign: 'center', fontSize: 34 },
  sheet: {
    width: '100%',
    maxWidth: measures.text,
    backgroundColor: palette.paper,
    borderRadius: measures.radius,
    padding: 18,
    alignItems: 'center',
    gap: 14,
  },
  label: { fontFamily: fonts.display, color: palette.ink, fontSize: 22, textAlign: 'center' },
  copy: { fontSize: 17, lineHeight: 25, color: palette.ink },
});
