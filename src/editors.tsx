import { CalendarDays, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { courseColors, fullDate, taskTypes, type Course, type CourseColor, type Task, type TaskType } from './planner';
import { colors, fonts } from './theme';
import { Action, IconButton, MonthGrid, SectionTitle } from './ui';

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable accessibilityElementsHidden importantForAccessibility="no" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View accessibilityViewIsModal style={styles.sheet}>
          <View style={styles.heading}>
            <SectionTitle>{title}</SectionTitle>
            <IconButton label="Kapat" onPress={onClose}><X color={colors.ink} size={22} /></IconButton>
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.muted} style={[styles.input, props.multiline && styles.multiline, style]} />
    </View>
  );
}

export function Choice({ label, active, onPress, swatch }: { label: string; active: boolean; onPress: () => void; swatch?: string }) {
  return (
    <Pressable accessibilityRole="button" aria-selected={active} onPress={onPress} style={[styles.choice, active && styles.activeChoice]}>
      {swatch && <View style={[styles.swatch, { backgroundColor: swatch }]} />}
      <Text style={[styles.choiceText, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

function ErrorText({ children }: { children: ReactNode }) {
  return <Text accessibilityLiveRegion="polite" style={styles.error}>{children}</Text>;
}

function DeleteControl({ question, onDelete }: { question: string; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={styles.delete}><Text style={styles.error}>Sil</Text></Pressable>;
  }
  return (
    <View style={styles.dateBox}>
      <Text style={styles.info}>{question}</Text>
      <View style={styles.choices}>
        <Action secondary label="Vazgeç" onPress={() => setConfirming(false)} />
        <Action label="Silmeyi onayla" onPress={onDelete} />
      </View>
    </View>
  );
}

type TaskFields = Pick<Task, 'title' | 'type' | 'date' | 'courseId' | 'notes'>;
export function TaskEditor({ existing, startDate, today, courses, startType, startCourseId, onSave, onDelete, onClose }: {
  existing?: Task; startDate: string; today: string; courses: Course[]; startType: TaskType; startCourseId?: string;
  onSave: (task: TaskFields) => void; onDelete: () => void; onClose: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? '');
  const [type, setType] = useState(existing?.type ?? startType);
  const [date, setDate] = useState<string | null>(existing ? existing.date : startType === 'todo' ? null : startDate);
  const [courseId, setCourseId] = useState<string | null>(existing ? existing.courseId : startCourseId ?? null);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(date ?? startDate);
  const [error, setError] = useState('');

  function save() {
    if (!title.trim()) { setError('Bir başlık yaz.'); return; }
    if (type !== 'todo' && !date) { setError('Bu kayıt için bir tarih seç.'); return; }
    onSave({ title: title.trim(), type, date, courseId, notes: notes.trim() });
  }

  return (
    <Sheet title={existing ? 'Kaydı düzenle' : 'Yeni kayıt'} onClose={onClose}>
      <Field label="Başlık" placeholder="Örn. Matematik problem seti" value={title} onChangeText={setTitle} maxLength={120} />
      <Text style={styles.label}>Kayıt türü</Text>
      <View style={styles.choices}>
        {(Object.keys(taskTypes) as TaskType[]).map(key => (
          <Choice key={key} label={taskTypes[key].label} active={type === key} onPress={() => {
            setType(key);
            if (key !== 'todo' && !date) setDate(startDate);
          }} />
        ))}
      </View>
      <Text style={styles.label}>{type === 'todo' ? 'Tarih (isteğe bağlı)' : 'Tarih'}</Text>
      <Pressable accessibilityRole="button" aria-expanded={showCalendar} onPress={() => { setCalendarMonth(date ?? startDate); setShowCalendar(!showCalendar); }} style={styles.dateButton}>
        <CalendarDays color={colors.green} size={18} />
        <Text style={styles.info}>{date ? fullDate(date) : 'Tarih seç'}</Text>
      </Pressable>
      {showCalendar && <View style={styles.dateBox}>
        <MonthGrid cursor={calendarMonth} selected={date ?? ''} today={today} onMove={setCalendarMonth} onSelect={value => { setDate(value); setShowCalendar(false); }} />
        {type === 'todo' && date && <Action secondary label="Tarihi kaldır" onPress={() => { setDate(null); setShowCalendar(false); }} />}
      </View>}
      <Text style={styles.label}>Ders etiketi</Text>
      <View style={styles.choices}>
        <Choice label="Etiket yok" active={!courseId} onPress={() => setCourseId(null)} />
        {courses.map(course => <Choice key={course.id} label={course.name} swatch={courseColors[course.color].ink} active={course.id === courseId} onPress={() => setCourseId(course.id)} />)}
      </View>
      {!courses.length && <Text style={styles.info}>Dersler bölümünden etiket oluşturabilirsin.</Text>}
      <Field label="Notlar" placeholder="İsteğe bağlı" value={notes} onChangeText={setNotes} multiline maxLength={1200} />
      {!!error && <ErrorText>{error}</ErrorText>}
      <Action label="Kaydet" onPress={save} />
      {existing && <DeleteControl question="Bu kayıt kalıcı olarak silinecek." onDelete={onDelete} />}
    </Sheet>
  );
}

type CourseFields = Pick<Course, 'name' | 'description' | 'color'>;
export function CourseEditor({ existing, courses, onSave, onDelete, onClose }: {
  existing?: Course; courses: Course[]; onSave: (course: CourseFields) => void; onDelete: () => void; onClose: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [color, setColor] = useState<CourseColor>(existing?.color ?? 'green');
  const [error, setError] = useState('');

  function save() {
    const trimmed = name.trim();
    if (!trimmed) { setError('Dersin adını yaz.'); return; }
    if (courses.some(course => course.id !== existing?.id && course.name.toLocaleLowerCase('tr-TR') === trimmed.toLocaleLowerCase('tr-TR'))) {
      setError('Bu adla bir ders zaten var.');
      return;
    }
    onSave({ name: trimmed, description: description.trim(), color });
  }

  return (
    <Sheet title={existing ? 'Dersi düzenle' : 'Yeni ders'} onClose={onClose}>
      <Field label="Ders adı" placeholder="Örn. Biyoloji" value={name} onChangeText={setName} maxLength={60} />
      <Field label="Ders açıklaması" placeholder="Konular, kaynaklar ve diğer notlar" value={description} onChangeText={setDescription} multiline maxLength={1200} />
      <Text style={styles.label}>Etiket rengi</Text>
      <View style={styles.choices}>
        {(Object.keys(courseColors) as CourseColor[]).map(key => <Choice key={key} label={courseColors[key].label} swatch={courseColors[key].ink} active={color === key} onPress={() => setColor(key)} />)}
      </View>
      {!!error && <ErrorText>{error}</ErrorText>}
      <Action label="Dersi kaydet" onPress={save} />
      {existing && <DeleteControl question="Ders silinecek. Bu derse ait kayıtlar etiketsiz olarak saklanacak." onDelete={onDelete} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#24292180', alignItems: 'center', justifyContent: 'center', padding: 16 },
  sheet: { width: '100%', maxWidth: 500, maxHeight: '90%', borderWidth: 1, borderColor: colors.rule, borderTopWidth: 3, borderTopColor: colors.pink, backgroundColor: colors.paper, overflow: 'hidden' },
  heading: { paddingHorizontal: 20, paddingVertical: 8, borderBottomWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  content: { padding: 20, gap: 10 },
  field: { gap: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink, marginTop: 4 },
  input: { color: colors.ink, backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 2, padding: 11, minHeight: 44, fontFamily: fonts.body, fontSize: 15 },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 2, backgroundColor: colors.cover, borderWidth: 1, borderColor: colors.line, maxWidth: '100%' },
  activeChoice: { backgroundColor: colors.paleGreen, borderColor: colors.green },
  choiceText: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink, flexShrink: 1 },
  activeText: { fontFamily: fonts.bold, color: colors.green },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  dateButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 9, minHeight: 44, borderWidth: 1, borderColor: colors.line, borderRadius: 2 },
  dateBox: { padding: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 2, gap: 8 },
  info: { fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  error: { fontFamily: fonts.bold, fontSize: 14, color: colors.strongPink },
  delete: { alignSelf: 'flex-start', paddingHorizontal: 9, minHeight: 44, justifyContent: 'center' },
});
