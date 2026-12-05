export type TaskType = 'assignment' | 'exam' | 'quiz' | 'todo';
export type CourseColor = 'green' | 'pink' | 'gold' | 'blue' | 'purple';

export type Course = {
  id: string;
  name: string;
  description: string;
  color: CourseColor;
  example?: boolean;
};

export type Task = {
  id: string;
  title: string;
  type: TaskType;
  date: string | null;
  courseId: string | null;
  notes: string;
  done: boolean;
  example?: boolean;
};

export type Planner = { tasks: Task[]; courses: Course[] };

export const taskTypes = {
  assignment: { label: 'Ödev', ink: '#234e3d', paper: '#e5ecda' },
  exam: { label: 'Sınav', ink: '#86304b', paper: '#f5dce1' },
  quiz: { label: 'Quiz', ink: '#72521d', paper: '#f3e6c3' },
  todo: { label: 'Yapılacak', ink: '#464138', paper: '#ebe4d7' },
} satisfies Record<TaskType, { label: string; ink: string; paper: string }>;

export const courseColors = {
  green: { label: 'Yeşil', ink: '#274d3c', paper: '#e1e9d9' },
  pink: { label: 'Pembe', ink: '#8b304d', paper: '#f5dce4' },
  gold: { label: 'Sarı', ink: '#6c5017', paper: '#f3e6c4' },
  blue: { label: 'Mavi', ink: '#355473', paper: '#dce8ef' },
  purple: { label: 'Mor', ink: '#65487d', paper: '#ebe1f0' },
} satisfies Record<CourseColor, { label: string; ink: string; paper: string }>;

export const weekdayLabels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
const monthFormatter = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' });
const shortFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
const weekdayFormatter = new Intl.DateTimeFormat('tr-TR', { weekday: 'long' });
const shortMonthFormatter = new Intl.DateTimeFormat('tr-TR', { month: 'short' });

export function dateKey(date = new Date()) {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function localDate(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function shiftDay(key: string, amount: number) {
  const date = localDate(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

export function shiftMonth(key: string, amount: number) {
  const date = localDate(key);
  const first = new Date(date.getFullYear(), date.getMonth() + amount, 1, 12);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  first.setDate(Math.min(date.getDate(), lastDay));
  return dateKey(first);
}

export function weekDays(key: string) {
  const daysSinceMonday = (localDate(key).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => shiftDay(key, index - daysSinceMonday));
}

export function monthDays(key: string) {
  const first = weekDays(`${key.slice(0, 7)}-01`)[0];
  return Array.from({ length: 42 }, (_, index) => shiftDay(first, index));
}

export function fullDate(key: string) { return dateFormatter.format(localDate(key)); }
export function shortDate(key: string) { return shortFormatter.format(localDate(key)); }
export function monthName(key: string) { return monthFormatter.format(localDate(key)); }
export function weekdayName(key: string) { return weekdayFormatter.format(localDate(key)); }
export function shortMonthName(key: string) { return shortMonthFormatter.format(localDate(key)); }
export function dayNumber(key: string) { return localDate(key).getDate(); }

export function groupByDate(tasks: Task[]) {
  const groups = new Map<string, Task[]>();
  for (const task of tasks) {
    if (task.date) groups.set(task.date, [...(groups.get(task.date) ?? []), task]);
  }
  return [...groups].sort(([first], [second]) => first.localeCompare(second));
}

export function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
}

export function initialPlanner(today: string): Planner {
  const courses: Course[] = [
    { id: 'math', name: 'Matematik', description: 'Fonksiyonlar, limit ve türev. Ders notlarını ve problem setlerini burada takip et.', color: 'green', example: true },
    { id: 'physics', name: 'Fizik', description: 'Mekanik konuları ve laboratuvar çalışmaları.', color: 'pink', example: true },
    { id: 'history', name: 'Tarih', description: 'Okuma notları, kronoloji ve ders sunumları.', color: 'gold', example: true },
  ];
  const tasks: Task[] = [
    { id: 'example-1', title: 'Türev problem seti', type: 'assignment', date: today, courseId: 'math', notes: 'Bölüm 4, 1–12. sorular.', done: false, example: true },
    { id: 'example-2', title: 'Hareket ve kuvvet', type: 'quiz', date: shiftDay(today, 1), courseId: 'physics', notes: 'Newton yasaları ve serbest cisim diyagramları.', done: false, example: true },
    { id: 'example-3', title: 'Cumhuriyet dönemi', type: 'exam', date: shiftDay(today, 3), courseId: 'history', notes: 'İlk dört haftanın ders notları.', done: false, example: true },
    { id: 'example-4', title: 'Ders notlarını düzenle', type: 'todo', date: null, courseId: null, notes: '', done: false, example: true },
    { id: 'example-5', title: 'Kütüphane kitabını iade et', type: 'todo', date: null, courseId: null, notes: '', done: false, example: true },
    { id: 'example-6', title: 'Haftalık planı hazırla', type: 'todo', date: null, courseId: null, notes: '', done: true, example: true },
  ];
  return { tasks, courses };
}

export function removeExamples(planner: Planner): Planner {
  const tasks = planner.tasks.filter(task => !task.example);
  const usedCourses = new Set(tasks.map(task => task.courseId));
  return { tasks, courses: planner.courses.filter(course => !course.example || usedCourses.has(course.id)) };
}
