import { createPersistentStore, useStore } from '../lib/store';
import type { Profile } from './types';

/** Null until the student finishes welcome. */
export const profileStore = createPersistentStore<Profile | null>('profile', null);

export function getProfile(): Profile {
  const profile = profileStore.get();
  if (!profile) throw new Error('Profile is not set up yet');
  return profile;
}

export function useProfile(): Profile {
  const profile = useStore(profileStore);
  if (!profile) throw new Error('Profile is not set up yet');
  return profile;
}
