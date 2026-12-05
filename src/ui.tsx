import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, ClipboardList, ListChecks, Pencil, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { courseColors, dayNumber, fullDate, monthDays, monthName, shiftMonth, shortDate, taskTypes, weekdayLabels, type Course, type Task } from './planner';
import { colors, fonts } from './theme';

export function IconButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>{children}</Pressable>;
}

export function Action({ label, onPress, icon = false, secondary = false, imprint = false }: { label: string; onPress: () => void; icon?: boolean; secondary?: boolean; imprint?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, secondary && styles.secondary, imprint && styles.imprint, pressed && styles.pressed]}>
      {icon && <Plus size={17} color={secondary ? colors.green : colors.white} strokeWidth={2.5} />}
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.sectionTitle}>{children}</Text>;
}

export function Eyebrow({ children, pink = false }: { children: ReactNode; pink?: boolean }) {
  return <Text style={[styles.eyebrow, pink && styles.pink]}>{children}</Text>;
}

export function Chip({ label, ink, paper }: { label: string; ink: string; paper: string }) {
  return <View style={[styles.chip, { backgroundColor: paper }]}><Text style={[styles.chipText, { color: ink }]}>{label}</Text></View>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <View style={styles.empty}><Text style={styles.emptyText}>{children}</Text></View>;
}

export function TaskRow({ task, course, onCheck, onEdit, compact = false }: { task: Task; course?: Course; onCheck: () => void; onEdit: () => void; compact?: boolean }) {
  const type = taskTypes[task.type];
  const courseColor = course && courseColors[course.color];

  return (
    <View style={[styles.taskRow, compact && styles.compactRow]}>
      <Pressable accessibilityRole="checkbox" aria-checked={task.done} accessibilityLabel={task.title} onPress={onCheck} style={styles.checkHit}>
        <View style={[styles.check, task.done && styles.checked]}>{task.done && <Check color={colors.white} size={14} strokeWidth={3} />}</View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${task.title} düzenle`} onPress={onEdit} style={styles.taskEdit}>
        <View style={styles.taskBody}>
          <Text style={[styles.taskTitle, task.done && styles.done]}>{task.title}</Text>
          {(!compact || course || task.date) && <View style={styles.chips}>
            {!compact && <Chip {...type} />}
            {compact && task.date && <Chip label={shortDate(task.date)} ink={colors.green} paper={colors.cover} />}
            {course && courseColor && <Chip {...courseColor} label={course.name} />}
          </View>}
        </View>
        <Pencil color={colors.muted} size={compact ? 14 : 16} />
      </Pressable>
    </View>
  );
}

export function MonthGrid({ cursor, selected, today, markers = [], onMove, onSelect }: {
  cursor: string; selected: string; today: string; markers?: Task[];
  onMove: (date: string) => void; onSelect: (date: string) => void;
}) {
  const days = monthDays(cursor);

  return (
    <View>
      <View style={styles.monthHeading}>
        <IconButton label="Önceki ay" onPress={() => onMove(shiftMonth(cursor, -1))}><ChevronLeft color={colors.green} size={21} /></IconButton>
        <Text accessibilityRole="header" style={styles.monthTitle}>{monthName(cursor)}</Text>
        <IconButton label="Sonraki ay" onPress={() => onMove(shiftMonth(cursor, 1))}><ChevronRight color={colors.green} size={21} /></IconButton>
      </View>
      <View style={styles.calendarRow}>
        {weekdayLabels.map(label => <Text key={label} style={styles.weekday}>{label}</Text>)}
      </View>
      {Array.from({ length: 6 }, (_, week) => (
        <View key={days[week * 7]} style={styles.calendarRow}>
          {days.slice(week * 7, week * 7 + 7).map(day => {
            const entries = markers.filter(task => task.date === day);
            const highlighted = selected === day;
            return (
              <Pressable key={day} accessibilityRole="button" aria-selected={highlighted}
                accessibilityLabel={`${fullDate(day)}${entries.length ? `, ${entries.length} kayıt` : ''}`}
                onPress={() => onSelect(day)} style={[styles.calendarDay, today === day && styles.today, highlighted && styles.selectedDay]}>
                <Text style={[styles.dayText, day.slice(0, 7) !== cursor.slice(0, 7) && styles.outside, highlighted && styles.inverse]}>{dayNumber(day)}</Text>
                <View style={styles.markers}>
                  {entries.slice(0, 3).map(task => <View key={task.id} style={[styles.dot, { backgroundColor: highlighted ? colors.white : taskTypes[task.type].ink, opacity: task.done ? 0.4 : 1 }]} />)}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export const navItems = [
  { key: 'agenda', label: 'Ajanda', Icon: ClipboardList },
  { key: 'calendar', label: 'Takvim', Icon: CalendarDays },
  { key: 'list', label: 'Listem', Icon: ListChecks },
  { key: 'courses', label: 'Dersler', Icon: BookOpen },
] as const;
export type Page = typeof navItems[number]['key'];

const styles = StyleSheet.create({
  icon: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  pressed: { opacity: 0.68 },
  action: { minHeight: 44, borderWidth: 1, borderColor: colors.green, borderRadius: 2, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, paddingHorizontal: 13 },
  imprint: { backgroundColor: colors.strongPink, borderColor: colors.strongPink, boxShadow: '3px 3px 0px #234534' },
  actionText: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
  secondary: { backgroundColor: colors.paper, borderColor: colors.line },
  secondaryText: { color: colors.green },
  sectionTitle: { fontFamily: fonts.display, fontSize: 26, color: colors.ink, letterSpacing: -0.9 },
  eyebrow: { fontFamily: fonts.mono, fontSize: 10, color: colors.green, letterSpacing: 1.5, textTransform: 'uppercase' },
  pink: { color: colors.strongPink },
  chip: { borderRadius: 2, paddingHorizontal: 7, paddingVertical: 3, maxWidth: '100%' },
  chipText: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 13 },
  empty: { paddingVertical: 24, paddingHorizontal: 10 },
  emptyText: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  taskRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: colors.lightLine, minHeight: 56, gap: 3 },
  compactRow: { minHeight: 50 },
  checkHit: { justifyContent: 'center', alignItems: 'center', width: 44, minHeight: 44 },
  check: { height: 21, width: 21, borderRadius: 2, borderColor: colors.green, borderWidth: 1.3, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.green },
  taskEdit: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 12 },
  taskBody: { flex: 1, minHeight: 44, justifyContent: 'center', paddingVertical: 6, gap: 4 },
  taskTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  done: { textDecorationLine: 'line-through', color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  monthHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  monthTitle: { fontFamily: fonts.display, fontSize: 21, color: colors.ink },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { flex: 1, fontFamily: fonts.mono, fontSize: 10, textAlign: 'center', color: colors.muted, paddingVertical: 6 },
  calendarDay: { flex: 1, margin: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 2, borderWidth: 1, borderColor: colors.lightLine },
  today: { borderColor: colors.strongPink },
  selectedDay: { backgroundColor: colors.green, borderColor: colors.green, borderBottomWidth: 3, borderBottomColor: colors.pink },
  dayText: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  outside: { color: '#777162' },
  inverse: { color: colors.white },
  markers: { minHeight: 5, flexDirection: 'row', gap: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
