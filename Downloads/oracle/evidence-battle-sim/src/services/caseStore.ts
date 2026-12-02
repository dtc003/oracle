import { auth } from './firebase';

export interface SavedCaseMeta { id: string; name: string; caseType: 'CIVIL' | 'CRIMINAL' | null; charCount: number; createdAt: number | null }

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Please sign in.');
  const res = await fetch('/api/cases', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data as T;
}

export const listSavedCases = () => call<{ cases: SavedCaseMeta[] }>({ action: 'list' }).then(r => r.cases);
export const getSavedCase = (id: string) => call<{ id: string; name: string; caseType: 'CIVIL' | 'CRIMINAL' | null; text: string }>({ action: 'get', id });
export const saveCase = (name: string, text: string, caseType?: 'CIVIL' | 'CRIMINAL') => call<{ id: string }>({ action: 'save', name, text, caseType });
export const deleteSavedCase = (id: string) => call<{ ok: boolean }>({ action: 'delete', id });
