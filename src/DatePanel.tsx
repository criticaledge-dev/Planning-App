import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayNumber, fullDate, groupByDate, shiftDay, shortDate, shortMonthName, taskTypes, weekDays, weekdayLabels, weekdayName, type Course, type Task } from './planner';
import { colors, fonts } from './theme';
import { Action, Empty, Eyebrow, IconButton, MonthGrid, SectionTitle } from './ui';

export type DateView = 'agenda' | 'week' | 'month';

const folderTabs: { key: DateView; label: string }[] = [
  { key: 'agenda', label: 'Ajanda' }, { key: 'week', label: 'Hafta' }, { key: 'month', label: 'Ay' },
];

type DatePanelProps = {
  view: DateView;
  selected: string;
  today: string;
  scheduled: Task[];
  activeCourse?: Course;
  onView: (view: DateView) => void;
  onSelect: (date: string) => void;
  onFilter: () => void;
  onAdd: () => void;
  renderTask: (task: Task) => ReactNode;
};

export function DatePanel({ view, selected, today, scheduled, activeCourse, onView, onSelect, onFilter, onAdd, renderTask }: DatePanelProps) {
  const [showCompletedDates, setShowCompletedDates] = useState(false);
  const agendaTasks = showCompletedDates ? scheduled : scheduled.filter(task => !task.done);
  const week = weekDays(selected);

  function dayTasks(date: string, entries: Task[]) {
    return (
      <View key={date} style={styles.dayGroup}>
        <View accessible accessibilityLabel={fullDate(date)} style={[styles.dayStub, date === today && styles.currentStub]}>
          <Text style={[styles.stubNumber, date === today && styles.currentInk]}>{String(dayNumber(date)).padStart(2, '0')}</Text>
          <Text style={[styles.stubMonth, date === today && styles.currentInk]}>{shortMonthName(date).toLocaleUpperCase('tr-TR')}</Text>
        </View>
        <View style={styles.dayBody}>
          <View style={styles.dayHeading}>
            <Eyebrow pink={date === today}>{date === today ? `Bugün · ${weekdayName(date)}` : weekdayName(date)}</Eyebrow>
            {date < today && entries.some(task => !task.done) && <Text style={styles.overdue}>Gecikti</Text>}
          </View>
          {entries.map(task => renderTask(task))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.dateColumn}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {folderTabs.map(({ key, label }, index) => <Pressable key={key} accessibilityRole="tab" aria-selected={view === key}
          onPress={() => onView(key)} style={[styles.tab, index === 1 && styles.middleTab, index === 2 && styles.lastTab, view === key && styles.activeTab]}>
          <Text style={[styles.tabText, view === key && styles.activeTabText]}>{label}</Text>
        </Pressable>)}
      </View>
      <View style={styles.folder}>
        <View style={styles.panelHeading}>
          <SectionTitle>{view === 'agenda' ? 'Tarih sırası' : view === 'week' ? 'Haftalık plan' : 'Ay takvimi'}</SectionTitle>
          <Pressable accessibilityRole="button" accessibilityLabel="Derse göre filtrele" onPress={onFilter} style={styles.filterButton}>
            <SlidersHorizontal color={colors.green} size={15} />
            <Text numberOfLines={1} style={styles.filterText}>{activeCourse?.name ?? 'Tüm dersler'}</Text>
          </Pressable>
        </View>
        {view === 'agenda' && <>
          {groupByDate(agendaTasks).map(([date, entries]) => dayTasks(date, entries))}
          {!agendaTasks.length && <Empty>Bu görünümde tarihli kayıt yok.</Empty>}
          {scheduled.some(task => task.done) && <Pressable accessibilityRole="button" onPress={() => setShowCompletedDates(!showCompletedDates)} style={styles.textButton}>
            <Text style={styles.linkText}>{showCompletedDates ? 'Tamamlananları gizle' : 'Tamamlananları göster'}</Text>
          </Pressable>}
        </>}
        {view === 'week' && <>
          <View style={styles.weekHeading}>
            <IconButton label="Önceki hafta" onPress={() => onSelect(shiftDay(selected, -7))}><ChevronLeft size={20} color={colors.green} /></IconButton>
            <Text style={styles.weekTitle}>{shortDate(week[0])} – {shortDate(week[6])}</Text>
            <IconButton label="Sonraki hafta" onPress={() => onSelect(shiftDay(selected, 7))}><ChevronRight size={20} color={colors.green} /></IconButton>
          </View>
          <View style={styles.weekStrip}>
            {week.map((date, index) => {
              const active = date === selected;
              const entries = scheduled.filter(task => task.date === date);
              return <Pressable key={date} accessibilityRole="button" aria-selected={active} accessibilityLabel={`${fullDate(date)}, ${entries.length} kayıt`}
                onPress={() => onSelect(date)} style={[styles.weekDay, active && styles.weekDayActive]}>
                <Text style={[styles.weekLabel, active && styles.inverse]}>{weekdayLabels[index]}</Text>
                <Text style={[styles.weekNumber, active && styles.inverse]}>{dayNumber(date)}</Text>
                <View style={styles.weekDots}>{entries.slice(0, 3).map(task => <View key={task.id} style={[styles.dot, { backgroundColor: active ? colors.paper : taskTypes[task.type].ink }]} />)}</View>
              </Pressable>;
            })}
          </View>
        </>}
        {view === 'month' && <MonthGrid cursor={selected} selected={selected} today={today} markers={scheduled} onMove={onSelect} onSelect={onSelect} />}
        {view !== 'agenda' && <>
          <View style={styles.todayBar}>
            <Pressable accessibilityRole="button" onPress={() => onSelect(today)} style={styles.textButton}><Text style={styles.linkText}>Bugüne dön</Text></Pressable>
            <Action label="Bu güne ekle" icon secondary onPress={onAdd} />
          </View>
          {dayTasks(selected, scheduled.filter(task => task.date === selected))}
          {!scheduled.some(task => task.date === selected) && <Empty>Bu gün için kayıt yok.</Empty>}
        </>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dateColumn: { flex: 1, minWidth: 0 },
  tabs: { flexDirection: 'row', gap: 2, paddingLeft: 0, paddingRight: 17, alignItems: 'flex-end' },
  tab: { flex: 1, maxWidth: 135, minHeight: 41, borderWidth: 1, borderBottomWidth: 0, borderColor: colors.rule, borderTopRightRadius: 20, backgroundColor: '#e3d6b9', alignItems: 'center', justifyContent: 'center' },
  middleTab: { backgroundColor: '#ecd0d7' },
  lastTab: { backgroundColor: colors.paleGreen },
  activeTab: { backgroundColor: colors.paper, minHeight: 45, borderTopWidth: 2, borderTopColor: colors.pink, zIndex: 1, marginBottom: -1 },
  tabText: { fontFamily: fonts.mono, fontSize: 12, color: colors.green },
  activeTabText: { color: colors.strongPink },
  folder: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 12, borderWidth: 1, borderColor: colors.rule, backgroundColor: colors.paper, minHeight: 130, gap: 7 },
  panelHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 7 },
  filterButton: { maxWidth: '49%', minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.cover },
  filterText: { fontFamily: fonts.bold, fontSize: 11, color: colors.green, flexShrink: 1 },
  dayGroup: { marginTop: 4, flexDirection: 'row', borderTopWidth: 1, borderColor: colors.line },
  dayStub: { width: 49, alignItems: 'center', justifyContent: 'flex-start', paddingVertical: 8, backgroundColor: colors.cover, borderRightWidth: 1, borderColor: colors.line },
  currentStub: { backgroundColor: colors.palePink },
  stubNumber: { fontFamily: fonts.mono, fontSize: 22, lineHeight: 27, letterSpacing: -1, color: colors.green },
  stubMonth: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 0.65, color: colors.green },
  currentInk: { color: colors.strongPink },
  dayBody: { flex: 1, minWidth: 0 },
  dayHeading: { minHeight: 28, flexDirection: 'row', gap: 5, justifyContent: 'space-between', alignItems: 'center', paddingLeft: 9, paddingRight: 4 },
  overdue: { color: colors.strongPink, fontFamily: fonts.bold, fontSize: 11 },
  weekHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weekTitle: { color: colors.ink, fontFamily: fonts.display, fontSize: 20 },
  weekStrip: { flexDirection: 'row', gap: 4 },
  weekDay: { flex: 1, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', borderTopWidth: 2, borderColor: colors.line, backgroundColor: colors.cover, gap: 3, minHeight: 62 },
  weekDayActive: { backgroundColor: colors.green, borderColor: colors.pink },
  weekLabel: { fontFamily: fonts.mono, fontSize: 9, color: colors.muted },
  weekNumber: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  inverse: { color: colors.white },
  weekDots: { height: 5, flexDirection: 'row', gap: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  todayBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 3, gap: 8 },
  textButton: { alignSelf: 'flex-start', minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 3 },
  linkText: { color: colors.green, fontFamily: fonts.bold, fontSize: 13 },
});
