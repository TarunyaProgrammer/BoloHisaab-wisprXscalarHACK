export interface DemoUser {
  name: string;
  email: string;
  businessName: string;
}

const STORAGE_KEY = 'bolohisaab_demo_user';

export const DEFAULT_DEMO_USER: DemoUser = {
  name: 'Rajesh Gupta',
  email: 'rajesh@bolohisaab.in',
  businessName: 'BoloHisaab Electricals',
};

export function getDemoUser(): DemoUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoUser;
  } catch {
    return null;
  }
}

export function setDemoUser(user: DemoUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearDemoUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}
