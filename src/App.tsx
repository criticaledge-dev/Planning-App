import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Fraunces_900Black_Italic } from '@expo-google-fonts/fraunces/900Black_Italic';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { SpaceMono_700Bold } from '@expo-google-fonts/space-mono/700Bold';
import { useFonts } from 'expo-font';
import { DatePanel, type DateView } from './DatePanel';
import { StatusBar } from 'expo-status-bar';
import { BookOpen, ChevronRight, CircleHelp, Plus } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Choice, CourseEditor, Sheet, TaskEditor } from './editors';
import { courseColors, dateKey, fullDate, newId, removeExamples, type Course, type Task, type TaskType } from './planner';
import { colors, fonts } from './theme';
import { Action, Empty, Eyebrow, SectionTitle, TaskRow, navItems, type Page } from './ui';
import { usePlanner } from './usePlanner';

type Editor = { kind: 'task'; type: TaskType; id?: string } | { kind: 'course'; id?: string } | { kind: 'filter' | 'examples' };
type ListFilter = 'all' | 'open' | 'done';

const listFilters: { key: ListFilter; label: string }[] = [
  { key: 'all', label: 'Tümü' }, { key: 'open', label: 'Açık' }, { key: 'done', label: 'Biten' },
];

export default function App() {
  return <SafeAreaProvider><PlannerApp /></SafeAreaProvider>;
}

function PlannerApp() {
  const [fontsReady, fontError] = useFonts({ Fraunces_700Bold, Fraunces_900Black_Italic, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, SpaceMono_700Bold });
  const { planner, error, update, retry } = usePlanner();
  const { width } = useWindowDimensions();
  const wide = width >= 880;
  const [today, setToday] = useState(dateKey);
  const [page, setPage] = useState<Page>('agenda');
  const [view, setView] = useState<DateView>('agenda');
  const [selected, setSelected] = useState(dateKey);
  const [courseFilter, setCourseFilter] = useState<string | null>(null);
  const [listFilter, setListFilter] = useState<ListFilter>('all');
  const [draft, setDraft] = useState('');
  const [editor, setEditor] = useState<Editor>();
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = 'tr';
    const refreshToday = () => setToday(dateKey());
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') refreshToday(); });
    const timer = setInterval(refreshToday, 30_000);
    return () => { subscription.remove(); clearInterval(timer); };
  }, []);

  function navigate(nextPage: Page, nextView: DateView = nextPage === 'calendar' ? 'month' : 'agenda') {
    setPage(nextPage);
    setView(nextView);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function showDateView(next: DateView) {
    setView(next);
    setPage(next === 'agenda' ? 'agenda' : 'calendar');
  }

  function toggle(id: string) {
    update(previous => ({ ...previous, tasks: previous.tasks.map(task => task.id === id ? { ...task, done: !task.done } : task) }));
  }

  function addQuickTask() {
    const title = draft.trim();
    if (!title) return;
    update(previous => ({ ...previous, tasks: [...previous.tasks, { id: newId(), title, type: 'todo', date: null, courseId: null, notes: '', done: false }] }));
    setDraft('');
    if (listFilter === 'done') setListFilter('all');
  }

  if ((!fontsReady && !fontError) || !planner) {
    return <SafeAreaView style={styles.loading}>
      {error === 'read' ? <><Text>Ajanda verileri okunamadı.</Text><Action label="Tekrar dene" onPress={retry} /></> : <ActivityIndicator accessibilityLabel="Ajanda yükleniyor" color={colors.green} />}
    </SafeAreaView>;
  }

  const { tasks, courses } = planner;
  const courseById = new Map(courses.map(course => [course.id, course]));
  const activeCourse = courseFilter ? courseById.get(courseFilter) : undefined;
  const scheduled = tasks.filter(task => task.date && (!activeCourse || task.courseId === activeCourse.id));
  const todos = tasks.filter(task => task.type === 'todo');
  const openTodos = todos.filter(task => !task.done).length;
  const examples = tasks.some(task => task.example) || courses.some(course => course.example);
  const taskEditor = editor?.kind === 'task' ? editor : undefined;
  const existingTask = taskEditor ? tasks.find(task => task.id === taskEditor.id) : undefined;
  const courseEditor = editor?.kind === 'course' ? editor : undefined;
  const existingCourse = courseEditor ? courses.find(course => course.id === courseEditor.id) : undefined;
  const isDatePage = page === 'agenda' || page === 'calendar';
  const closeEditor = () => setEditor(undefined);

  function row(task: Task, compact = false) {
    return <TaskRow key={task.id} task={task} compact={compact} course={task.courseId ? courseById.get(task.courseId) : undefined}
      onCheck={() => toggle(task.id)} onEdit={() => setEditor({ kind: 'task', id: task.id, type: task.type })} />;
  }

  function quickList(sidebar: boolean) {
    const filter = sidebar ? 'all' : listFilter;
    const visible = todos.filter(task => filter === 'all' || (filter === 'done' ? task.done : !task.done));
    const ordered = [...visible].sort((first, second) => Number(first.done) - Number(second.done));
    return (
      <View style={[styles.quickCard, !sidebar && styles.standalone]}>
        <View style={styles.panelHeading}>
          <SectionTitle>{sidebar ? 'Hızlı liste' : 'Listem'}</SectionTitle>
          <Text style={styles.counter}>{openTodos} açık</Text>
        </View>
        <View style={styles.quickForm}>
          <TextInput accessibilityLabel="Hızlı görev" placeholder="Bir görev yaz…" placeholderTextColor={colors.muted} value={draft} onChangeText={setDraft}
            onSubmitEditing={addQuickTask} returnKeyType="done" maxLength={120} style={styles.quickInput} />
          <Pressable accessibilityRole="button" accessibilityLabel="Hızlı görev ekle" onPress={addQuickTask} style={styles.quickAdd}><Plus size={22} color={colors.green} /></Pressable>
        </View>
        {!sidebar && <View style={styles.choiceRow}>{listFilters.map(filter => <Choice key={filter.key} label={filter.label} active={listFilter === filter.key} onPress={() => setListFilter(filter.key)} />)}</View>}
        {ordered.length ? ordered.slice(0, sidebar ? 4 : ordered.length).map(task => row(task, true)) : <Empty>{todos.length ? 'Bu görünümde görev yok.' : 'İlk görevini ekle.'}</Empty>}
        {sidebar && <Pressable accessibilityRole="button" style={styles.textButton} onPress={() => navigate('list')}>
          <Text style={styles.linkText}>Listemi aç</Text><ChevronRight color={colors.green} size={16} />
        </Pressable>}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <Image accessible={false} source={require('../assets/paper-grain.png')} resizeMode="repeat" style={styles.texture} />
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.frame, wide && styles.wideFrame]}>
          <View style={styles.topBar}>
            <View>
              <Text accessibilityRole="header" style={styles.brand}>derslik<Text style={styles.brandPeriod}>.</Text></Text>
              <Eyebrow>Okul ajandası</Eyebrow>
            </View>
            <View style={styles.topRight}>
              <Action icon label={page === 'courses' ? 'Yeni ders' : 'Yeni kayıt'} onPress={() => page === 'courses' ? setEditor({ kind: 'course' }) : setEditor({ kind: 'task', type: page === 'list' ? 'todo' : 'assignment' })} />
            </View>
          </View>
          {isDatePage && <View style={[styles.hero, wide && styles.wideHero]}>
            <Image accessible={false} source={require('../assets/field-journal.jpg')} resizeMode="contain" style={[styles.heroArt, wide && styles.wideArt]} />
            <View style={[styles.heroCopy, wide && styles.wideHeroCopy]}>
              <Text accessibilityRole="header" style={[styles.heroTitle, wide && styles.heroWideTitle]}>Okul planım</Text>
              <View style={styles.underline} />
              <Text style={styles.heroDate}>{fullDate(today)}</Text>
            </View>
          </View>}
          {error === 'write' && <View style={styles.status}><Text style={styles.bodyText}>Son değişiklikler kaydedilemedi.</Text><Action secondary label="Tekrar dene" onPress={retry} /></View>}

          {isDatePage && <View style={[styles.columns, wide && styles.columnsWide]}>
            <DatePanel view={view} selected={selected} today={today} scheduled={scheduled} activeCourse={activeCourse}
              onView={showDateView} onSelect={setSelected} onFilter={() => setEditor({ kind: 'filter' })}
              onAdd={() => setEditor({ kind: 'task', type: 'assignment' })} renderTask={row} />
            {wide && <View style={styles.side}>
              {quickList(true)}
              <Pressable accessibilityRole="button" onPress={() => navigate('courses')} style={styles.courseShortcut}>
                <View style={styles.bookIcon}><BookOpen size={22} color={colors.green} /></View>
                <View style={styles.courseShortcutCopy}><Text style={styles.courseName}>Dersler</Text><Text style={styles.bodyText}>{courses.length} ders etiketi</Text></View>
                <ChevronRight size={18} color={colors.green} />
              </Pressable>
            </View>}
          </View>}

          {page === 'list' && quickList(false)}
          {page === 'courses' && <View style={styles.standalone}>
            <View style={styles.panelHeading}><SectionTitle>Dersler</SectionTitle><Text style={styles.counter}>{courses.length} ders</Text></View>
            {!courses.length && <Empty>Ders açıklamalarını ve etiketlerini eklemek için bir ders oluştur.</Empty>}
            <View style={styles.courseGrid}>
              {courses.map(course => {
                const palette = courseColors[course.color];
                const count = tasks.filter(task => task.courseId === course.id && task.date).length;
                return <View key={course.id} style={[styles.courseCard, wide && styles.courseWide, { backgroundColor: palette.paper }]}>
                  <View style={styles.panelHeading}>
                    <BookOpen color={palette.ink} size={24} />
                    <Pressable accessibilityRole="button" accessibilityLabel={`${course.name} düzenle`} onPress={() => setEditor({ kind: 'course', id: course.id })} style={styles.textButton}>
                      <Text style={[styles.linkText, { color: palette.ink }]}>Düzenle</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.courseName}>{course.name}</Text>
                  {!!course.description && <Text style={styles.bodyText}>{course.description}</Text>}
                  <Pressable accessibilityRole="button" accessibilityLabel={`${course.name} tarihli kayıtlarını göster`} onPress={() => { setCourseFilter(course.id); navigate('agenda'); }} style={styles.textButton}>
                    <Text style={[styles.linkText, { color: palette.ink }]}>{count} tarihli kayıt</Text>
                    <ChevronRight size={15} color={palette.ink} />
                  </Pressable>
                </View>;
              })}
            </View>
          </View>}

          {examples && <Pressable accessibilityRole="button" onPress={() => setEditor({ kind: 'examples' })} style={styles.sampleLink}>
            <CircleHelp color={colors.muted} size={14} /><Text style={styles.sampleText}>Örnek verileri kaldır</Text>
          </Pressable>}
        </View>
      </ScrollView>
      <View style={styles.nav}>
        <View style={[styles.navInner, wide && styles.wideFrame]}>
          {navItems.map(({ key, label, Icon }) => <Pressable key={key} accessibilityRole="tab" aria-selected={page === key}
            onPress={() => navigate(key)} style={styles.navItem}>
            <View style={[styles.navIcon, page === key && styles.navActive]}><Icon size={21} strokeWidth={page === key ? 2.2 : 1.8} color={page === key ? colors.strongPink : colors.ink} /></View>
            <Text style={[styles.navLabel, page === key && styles.navActiveLabel]}>{label}</Text>
          </Pressable>)}
        </View>
      </View>

      {taskEditor && <TaskEditor key={taskEditor.id ?? 'new-task'} existing={existingTask} startType={taskEditor.type} startDate={view === 'agenda' ? today : selected}
        today={today} courses={courses} startCourseId={isDatePage ? activeCourse?.id : undefined} onClose={closeEditor} onSave={fields => {
          update(previous => ({ ...previous, tasks: existingTask
            ? previous.tasks.map(task => task.id === existingTask.id ? { ...task, ...fields, example: false } : task)
            : [...previous.tasks, { ...fields, id: newId(), done: false }] }));
          if (!existingTask && fields.type === 'todo' && listFilter === 'done') setListFilter('all');
          closeEditor();
        }} onDelete={() => { update(previous => ({ ...previous, tasks: previous.tasks.filter(task => task.id !== existingTask?.id) })); closeEditor(); }} />}
      {courseEditor && <CourseEditor key={courseEditor.id ?? 'new-course'} existing={existingCourse} courses={courses} onClose={closeEditor}
        onSave={fields => {
          update(previous => ({ ...previous, courses: existingCourse
            ? previous.courses.map(course => course.id === existingCourse.id ? { ...course, ...fields, example: false } : course)
            : [...previous.courses, { ...fields, id: newId() }] }));
          closeEditor();
        }} onDelete={() => {
          update(previous => ({
            courses: previous.courses.filter(course => course.id !== existingCourse?.id),
            tasks: previous.tasks.map(task => task.courseId === existingCourse?.id ? { ...task, courseId: null } : task),
          }));
          if (courseFilter === existingCourse?.id) setCourseFilter(null);
          closeEditor();
        }} />}
      {editor?.kind === 'filter' && <Sheet title="Ders filtresi" onClose={closeEditor}>
        <View style={styles.choiceRow}>
          <Choice label="Tüm dersler" active={!activeCourse} onPress={() => { setCourseFilter(null); closeEditor(); }} />
          {courses.map(course => <Choice key={course.id} label={course.name} swatch={courseColors[course.color].ink}
            active={activeCourse?.id === course.id} onPress={() => { setCourseFilter(course.id); closeEditor(); }} />)}
        </View>
      </Sheet>}
      {editor?.kind === 'examples' && <Sheet title="Örnek verileri kaldır" onClose={closeEditor}>
        <Text style={styles.bodyText}>Eklediğin ve düzenlediğin kayıtlar saklanır. Kalan örnek kayıtlar ve kullanılmayan örnek dersler silinir.</Text>
        <Action label="Örnekleri kaldır" onPress={() => { update(removeExamples); closeEditor(); }} />
      </Sheet>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', gap: 12 },
  app: { flex: 1, backgroundColor: colors.background },
  texture: { ...StyleSheet.absoluteFill, width: '100%', height: '100%', opacity: 0.5 },
  scroll: { flex: 1 },
  content: { alignItems: 'center' },
  frame: { width: '100%', maxWidth: 620, paddingHorizontal: 16, paddingTop: 9, paddingBottom: 18, gap: 14 },
  wideFrame: { maxWidth: 1060, paddingHorizontal: 30 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 5 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  brand: { color: colors.pink, fontFamily: fonts.brand, fontSize: 48, lineHeight: 55, letterSpacing: -3, textShadowColor: colors.green, textShadowOffset: { width: 1.5, height: 2 }, textShadowRadius: 0 },
  brandPeriod: { color: colors.green, textShadowColor: 'transparent' },
  hero: { minHeight: 147, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, borderRadius: 14, backgroundColor: colors.cover, justifyContent: 'center' },
  wideHero: { minHeight: 220, borderRadius: 18 },
  heroArt: { position: 'absolute', right: -38, bottom: -10, height: 162, width: 231, opacity: 0.96 },
  wideArt: { right: 4, bottom: -34, height: 302, width: 500 },
  heroCopy: { paddingHorizontal: 16, paddingVertical: 17, alignSelf: 'flex-start', maxWidth: '72%' },
  wideHeroCopy: { paddingHorizontal: 34 },
  heroTitle: { fontFamily: fonts.display, fontSize: 35, lineHeight: 42, letterSpacing: -1.65, color: colors.ink },
  heroWideTitle: { fontSize: 64, lineHeight: 74, letterSpacing: -3 },
  underline: { width: 58, height: 3, borderRadius: 3, backgroundColor: colors.pink, marginTop: 4, marginBottom: 10, transform: [{ rotate: '-5deg' }] },
  heroDate: { fontFamily: fonts.bold, fontSize: 13, color: colors.green },
  columns: { gap: 16, alignItems: 'stretch' },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 5 },
  side: { width: 311, gap: 13, paddingTop: 38 },
  panelHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 7 },
  quickCard: { padding: 14, borderWidth: 1, borderColor: colors.line, borderRadius: 13, backgroundColor: colors.paper, gap: 4 },
  standalone: { padding: 16, borderWidth: 1, borderColor: colors.line, borderRadius: 14, backgroundColor: colors.paper, gap: 10 },
  counter: { color: colors.strongPink, fontFamily: fonts.mono, fontSize: 10, padding: 6, backgroundColor: colors.palePink, borderRadius: 5 },
  quickForm: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 8, marginTop: 6 },
  quickInput: { flex: 1, minHeight: 44, paddingHorizontal: 10, color: colors.ink, fontFamily: fonts.body, fontSize: 14 },
  quickAdd: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paleGreen, borderTopRightRadius: 8, borderBottomRightRadius: 8 },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  textButton: { alignSelf: 'flex-start', minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 3 },
  linkText: { color: colors.green, fontFamily: fonts.bold, fontSize: 13 },
  courseShortcut: { flexDirection: 'row', backgroundColor: colors.paleGreen, borderColor: colors.line, borderWidth: 1, borderRadius: 12, alignItems: 'center', padding: 11, gap: 10 },
  bookIcon: { backgroundColor: colors.paper, height: 42, width: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  courseShortcutCopy: { flex: 1 },
  courseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  courseCard: { width: '100%', borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, gap: 4 },
  courseWide: { width: '48.8%' },
  courseName: { color: colors.ink, fontFamily: fonts.display, fontSize: 19 },
  bodyText: { color: colors.ink, fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  sampleLink: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34, paddingHorizontal: 3 },
  sampleText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12 },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 8, backgroundColor: colors.palePink },
  nav: { borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, alignItems: 'center' },
  navInner: { flexDirection: 'row', width: '100%', maxWidth: 620, justifyContent: 'space-around', paddingVertical: 5 },
  navItem: { flex: 1, alignItems: 'center', minHeight: 52, justifyContent: 'center', gap: 1 },
  navIcon: { width: 48, height: 28, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  navActive: { backgroundColor: colors.palePink },
  navLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 11 },
  navActiveLabel: { color: colors.strongPink },
});
