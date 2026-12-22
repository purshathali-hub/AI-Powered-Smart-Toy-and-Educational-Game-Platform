import { ChildProfile } from '../types/toy';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  age: number;
  avatar: string;
  learningFocus: string;
  password: string;
  profile: ChildProfile;
  createdAt: string;
}

const USERS_KEY = 'curiosity_kingdom_users';
const CURRENT_USER_KEY = 'curiosity_kingdom_current_user';

function readUsers(): AuthUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeUsers(users: AuthUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser(): AuthUser | null {
  try {
    const id = localStorage.getItem(CURRENT_USER_KEY);
    if (!id) return null;
    return readUsers().find(user => user.id === id) || null;
  } catch {
    return null;
  }
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
  age: number;
  learningFocus: string;
}): { user?: AuthUser; error?: string } {
  const users = readUsers();
  const email = input.email.trim().toLowerCase();

  if (users.some(user => user.email === email)) {
    return { error: 'An account with this email already exists.' };
  }

  const profile: ChildProfile = {
    name: input.name.trim(),
    age: input.age,
    avatar: '🚀',
    learningFocus: input.learningFocus || 'General Exploration',
    dailyScreenTimeLimitMins: 60,
    screenTimeUsedMins: 0,
    bedtimeHour: 20,
    stars: 0,
    xp: 0,
    level: 1,
    unlockedSkins: ['classic_cyan'],
    activeSkin: 'classic_cyan',
    unlockedHats: ['none'],
    activeHat: 'none'
  };

  const user: AuthUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    email,
    age: input.age,
    avatar: '🚀',
    learningFocus: input.learningFocus || 'General Exploration',
    password: input.password,
    profile,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  writeUsers(users);
  localStorage.setItem(CURRENT_USER_KEY, user.id);
  return { user };
}

export function loginUser(email: string, password: string): { user?: AuthUser; error?: string } {
  const user = readUsers().find(item => item.email === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    return { error: 'Incorrect email or password.' };
  }
  localStorage.setItem(CURRENT_USER_KEY, user.id);
  return { user };
}

export function saveCurrentProfile(profile: ChildProfile) {
  const currentId = localStorage.getItem(CURRENT_USER_KEY);
  if (!currentId) return;

  const users = readUsers();
  const updated = users.map(user =>
    user.id === currentId
      ? { ...user, profile, name: profile.name, age: profile.age, avatar: profile.avatar }
      : user
  );
  writeUsers(updated);
}

export function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}
