import { getToken, isDemoMode } from './auth';

import {
  DEMO_SESSION,
  demoProfile,
  demoCourses,
  getDemoAssignments,
} from './demo';

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:3001'
).replace(/\/+$/, '');

export type Assignment = {
  id: string;
  title: string;
  course: string;
  courseId: number;
  dueAt: string;
  lockAt: string | null;
  points: number | null;
  submitted: boolean;
  published: boolean;
  locked: boolean;
  url: string;
  status: 'overdue' | 'due-soon' | 'upcoming';
};

export type Profile = {
  id: number;
  name: string;
  avatarUrl: string;
};

export type Course = {
  id: number;
  name: string;
  courseCode: string;
};

async function request<T>(
  path: string,
  providedToken?: string
): Promise<T> {
  const token = providedToken || await getToken();

  if (token === DEMO_SESSION) {
    throw new Error(
      'Demo sessions cannot access the backend.'
    );
  }

  if (!token) {
    throw new Error('Connect your Canvas account first.');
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
    response = await fetch(`${API_URL}${path}`, {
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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'Unable to connect to Canvas.'
    );
  }

  return data as T;
}

export async function getProfile(
  token?: string
): Promise<Profile> {
  if (!token && isDemoMode()) {
    return { ...demoProfile };
  }

  return request<Profile>('/api/profile', token);
}

export async function getAssignments(): Promise<Assignment[]> {
  if (isDemoMode()) {
    return getDemoAssignments();
  }

  return request<Assignment[]>('/api/assignments');
}

export async function getCourses(): Promise<Course[]> {
  if (isDemoMode()) {
    return demoCourses.map(course => ({ ...course }));
  }

  return request<Course[]>('/api/courses');
}