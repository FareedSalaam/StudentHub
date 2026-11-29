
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

export async function getProfile(
  token?: string
): Promise<Profile> {
  return apiRequest<Profile>('/api/profile', token);
}

export async function getAssignments(): Promise<Assignment[]> {
  return apiRequest<Assignment[]>('/api/assignments');
}

export async function getCourses(): Promise<Course[]> {
  return apiRequest<Course[]>('/api/courses');
}