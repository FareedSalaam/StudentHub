import { Platform } from 'react-native';
import { getToken } from './auth';

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:3001'
).replace(/\/+$/, '');

export type Assignment = {
  id: string | number;
  title: string;
  course: string;
  dueAt: string | null;
  lockAt?: string | null;
  points?: number | null;
  submitted?: boolean;
  published?: boolean;
  locked?: boolean;
  url?: string;
  status: 'overdue' | 'due-soon' | 'upcoming';
};

export type Profile = {
  id: number;
  name: string;
  short_name?: string;
  sortable_name?: string;
  avatar_url?: string;
};

export type Course = {
  id: number;
  name: string;
  course_code?: string;
  current_grade?: string | null;
  current_score?: number | null;
};

async function apiRequest<T>(
  endpoint: string,
  providedToken?: string
): Promise<T> {
  const token = providedToken || await getToken();

  if (!token) {
    throw new Error('Please log in to your Canvas account.');
  }

  if (
    !API_URL.startsWith('https://') &&
    API_URL !== 'http://localhost:3001' &&
    API_URL !== 'http://127.0.0.1:3001'
  ) {
    throw new Error('A secure HTTPS backend is required.');
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error(
      'Could not connect to the StudentHub server.'
    );
  }

  if (response.status === 401) {
    throw new Error(
      'Your Canvas access token is invalid or expired.'
    );
  }

  if (response.status === 403) {
    throw new Error(
      'Canvas denied access to this resource.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Unable to complete request (${response.status}).`
    );
  }

  return await response.json() as T;
}

const CANVAS_URL = 'https://lbschools.instructure.com';

type CanvasAssignment = {
  id: number; name: string; due_at?: string | null;
  lock_at?: string | null; points_possible?: number | null;
  published?: boolean; locked_for_user?: boolean; html_url?: string;
  submission?: { excused?: boolean; missing?: boolean;
    submitted_at?: string | null; workflow_state?: string };
};

async function requireToken(provided?: string): Promise<string> {
  const token = provided || await getToken();
  if (!token) throw new Error('Please log in to your Canvas account.');
  return token;
}

async function canvasRequest(url: string, token: string): Promise<Response> {
  const parsed = new URL(url);
  if (parsed.origin !== CANVAS_URL || !parsed.pathname.startsWith('/api/v1/')) {
    throw new Error('Invalid Canvas API URL.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(parsed.toString(), {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      redirect: 'error', signal: controller.signal,
    });
    if (response.status === 401) throw new Error('Your Canvas access token is invalid or expired.');
    if (response.status === 403) throw new Error('Canvas denied access to this resource.');
    if (response.status === 429) throw new Error('Too many requests. Please try again later.');
    if (!response.ok) throw new Error(`Canvas request failed (${response.status}).`);
    if (response.url && new URL(response.url).origin !== CANVAS_URL) {
      throw new Error('Unexpected Canvas redirect.');
    }
    return response;
  } finally { clearTimeout(timer); }
}

async function canvasGetAll<T>(path: string, token: string): Promise<T[]> {
  let next: string | null = `${CANVAS_URL}/api/v1${path}`;
  const visited = new Set<string>();
  const results: T[] = [];
  while (next) {
    if (visited.has(next) || visited.size >= 100) throw new Error('Canvas pagination limit exceeded.');
    visited.add(next);
    const response = await canvasRequest(next, token);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Unexpected Canvas response.');
    results.push(...data as T[]);
    const link = (response.headers.get('link') || '').match(/<([^>]+)>\s*;\s*rel="?next"?/i);
    next = link ? new URL(link[1], next).toString() : null;
  }
  return results;
}

async function nativeCourses(token: string): Promise<Course[]> {
  const courses = await canvasGetAll<Course>('/courses?enrollment_state=active&enrollment_type=student&per_page=100', token);
  return courses.filter(c => c.id && c.name).map(c => ({id: c.id, name: c.name, course_code: c.course_code}));
}

export async function getProfile(token?: string): Promise<Profile> {
  if (Platform.OS === 'web') return apiRequest<Profile>('/api/profile', token);
  const response = await canvasRequest(`${CANVAS_URL}/api/v1/users/self/profile`, await requireToken(token));
  const p = await response.json() as Profile;
  return {id: p.id, name: p.name, short_name: p.short_name, sortable_name: p.sortable_name, avatar_url: p.avatar_url};
}

export async function getCourses(): Promise<Course[]> {
  if (Platform.OS === 'web') return apiRequest<Course[]>('/api/courses');
  return nativeCourses(await requireToken());
}

export async function getAssignments(): Promise<Assignment[]> {
  if (Platform.OS === 'web') return apiRequest<Assignment[]>('/api/assignments');
  const token = await requireToken();
  const now = new Date();
  const year = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  const start = new Date(year, 7, 1).getTime();
  const end = new Date(year + 1, 7, 1).getTime();
  const courses = await nativeCourses(token);
  const results: Assignment[] = [];
  for (let i = 0; i < courses.length; i += 3) {
    const batch = await Promise.all(courses.slice(i, i + 3).map(async course => {
      const items = await canvasGetAll<CanvasAssignment>(`/courses/${course.id}/assignments?per_page=100&include[]=submission`, token);
      const output: Assignment[] = [];
      for (const a of items) {
        const sub = a.submission;
        const submitted = Boolean(sub?.excused || (!sub?.missing && (sub?.submitted_at || sub?.workflow_state === 'submitted' || sub?.workflow_state === 'graded')));
        const due = a.due_at ? new Date(a.due_at).getTime() : NaN;
        if (a.published === false || submitted || !Number.isFinite(due) || due < start || due >= end) continue;
        const lock = a.lock_at ? new Date(a.lock_at).getTime() : NaN;
        const hours = (due - now.getTime()) / 3600000;
        output.push({id: `${course.id}-${a.id}`, title: a.name, course: course.name,
          dueAt: a.due_at || null, lockAt: a.lock_at || null, points: a.points_possible,
          submitted, published: true, locked: Boolean(a.locked_for_user || (Number.isFinite(lock) && lock <= now.getTime())),
          url: a.html_url, status: hours < 0 ? 'overdue' : hours <= 48 ? 'due-soon' : 'upcoming'});
      }
      return output;
    }));
    results.push(...batch.flat());
  }
  return results.sort((a,b) => new Date(a.dueAt!).getTime() - new Date(b.dueAt!).getTime());
}
