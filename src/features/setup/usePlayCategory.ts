import { useRouter } from 'expo-router';
import type { Id } from '@/engine/types';
import { useSetup } from '@/stores/setup';

/** Starts setting up a Category Challenge with one pack already chosen. */
export function usePlayCategory() {
  const router = useRouter();
  return (categoryId: Id) => {
    useSetup.getState().set({ mode: 'category', categoryId });
    router.push('/setup/teams');
  };
}
