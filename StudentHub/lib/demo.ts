import type { Assignment, Course, Profile } from './api';

export const DEMO_SESSION = 'studenthub-demo-session';

export const demoProfile: Profile = {
  id: -1,
  name: 'Demo Student',
  avatarUrl: '',
};

export const demoCourses: Course[] = [
  {
    id: 1,
    name: 'AP Computer Science',
    courseCode: 'APCS',
  },
  {
    id: 2,
    name: 'AP Calculus',
    courseCode: 'APCALC',
  },
  {
    id: 3,
    name: 'English Literature',
    courseCode: 'ENG',
  },
  {
    id: 4,
    name: 'Physics',
    courseCode: 'PHYS',
  },
  {
    id: 5,
    name: 'US History',
    courseCode: 'USH',
  },
];

const startTime = Date.now();
const hour = 60 * 60 * 1000;

export function getDemoAssignments(): Assignment[] {
  const samples = [
    { title: 'Programming Project', course: 0, hours: 30, points: 100 },
    { title: 'Derivative Practice', course: 1, hours: 8, points: 25 },
    { title: 'Literary Analysis Essay', course: 2, hours: 72, points: 100 },
    { title: 'Motion Lab Report', course: 3, hours: -12, points: 50 },
    { title: 'Chapter Review', course: 4, hours: 120, points: 30 },
    { title: 'Arrays and Algorithms', course: 0, hours: 36, points: 40 },
    { title: 'Integration Worksheet', course: 1, hours: 96, points: 25 },
    { title: 'Reading Response', course: 2, hours: -24, points: 20 },
  ];

  return samples.map((item, index): Assignment => {
    const dueTime = startTime + item.hours * hour;
    const remaining = (dueTime - Date.now()) / hour;

    return {
      id: `demo-${index}`,
      title: item.title,
      course: demoCourses[item.course].name,
      courseId: demoCourses[item.course].id,
      dueAt: new Date(dueTime).toISOString(),
      lockAt: new Date(dueTime + 72 * hour).toISOString(),
      points: item.points,
      submitted: false,
      published: true,
      locked: Date.now() >= dueTime + 72 * hour,
      url: '',
      status:
        remaining < 0
          ? 'overdue'
          : remaining <= 48
            ? 'due-soon'
            : 'upcoming',
    };
  }).sort(
    (a, b) =>
      new Date(a.dueAt).getTime() -
      new Date(b.dueAt).getTime()
  );
}