import { createPersistentStore } from '../lib/store';
import type { Preferences } from './types';

export const preferencesStore = createPersistentStore<Preferences>('preferences', {
  onboarded: false,
  weeklyGoalHours: 6,
  focusSubjects: ['math', 'physics'],
});
