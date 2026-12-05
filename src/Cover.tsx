import { Image, StyleSheet, Text, View } from 'react-native';
import { dayNumber, fullDate, weekdayName, shortMonthName } from './planner';
import { colors, fonts } from './theme';

export function Cover({ today, wide, compact }: { today: string; wide: boolean; compact: boolean }) {
  return (
    <View style={[styles.cover, wide && styles.wideCover]}>
      <View style={styles.rules} pointerEvents="none">
        {Array.from({ length: 9 }, (_, index) => <View key={index} style={styles.rule} />)}
      </View>
      <Image accessible={false} source={require('../assets/notebook-print.webp')} resizeMode="contain" style={[styles.art, compact && styles.compactArt, wide && styles.wideArt]} />
      <View style={[styles.copy, wide && styles.wideCopy]}>
        <Text accessibilityRole="header" accessibilityLabel="Okul planım" style={[styles.title, compact && styles.compactTitle, wide && styles.wideTitle]}>
          Okul{'\n'}<Text style={styles.secondLine}>planım</Text>
        </Text>
        <View accessible accessibilityLabel={fullDate(today)} style={styles.dateStamp}>
          <Text style={styles.day}>{String(dayNumber(today)).padStart(2, '0')}</Text>
          <View style={styles.dateCopy}>
            <Text style={styles.month}>{shortMonthName(today).toLocaleUpperCase('tr-TR')}</Text>
            <Text style={styles.weekday}>{weekdayName(today)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { minHeight: 206, overflow: 'hidden', borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.rule, backgroundColor: colors.cover, justifyContent: 'center' },
  wideCover: { minHeight: 252 },
  rules: { ...StyleSheet.absoluteFill, justifyContent: 'space-evenly', left: '49%', opacity: 0.62 },
  rule: { height: 1, backgroundColor: colors.line },
  art: { position: 'absolute', right: -15, bottom: -14, height: 163, width: '63%' },
  compactArt: { right: -31, height: 165, width: '64%' },
  wideArt: { right: 12, bottom: -58, height: 365, width: '66%' },
  copy: { paddingLeft: 10, paddingVertical: 14, alignSelf: 'flex-start', alignItems: 'flex-start', gap: 14 },
  wideCopy: { paddingLeft: 30, paddingVertical: 16, gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 49, lineHeight: 48, letterSpacing: -2.5, color: colors.ink },
  compactTitle: { fontSize: 42, lineHeight: 43, letterSpacing: -2 },
  wideTitle: { fontSize: 75, lineHeight: 68, letterSpacing: -4 },
  secondLine: { fontFamily: fonts.brand, color: colors.green },
  dateStamp: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.strongPink, backgroundColor: colors.cover, paddingHorizontal: 7, paddingVertical: 3, gap: 7, transform: [{ rotate: '-4deg' }] },
  day: { color: colors.strongPink, fontFamily: fonts.mono, fontSize: 22, lineHeight: 28, letterSpacing: -1 },
  dateCopy: { borderLeftWidth: 1, borderColor: colors.strongPink, paddingLeft: 7 },
  month: { color: colors.strongPink, fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.3 },
  weekday: { color: colors.strongPink, fontFamily: fonts.medium, fontSize: 11 },
});
