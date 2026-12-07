import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanThemeName, hasName } from '@/utils/theme';
import type { Theme } from '@/types';

type Result = { ok: true } | { ok: false; error: string };

interface ThemeState {
  themes: Theme[];
  addTheme: (name: string) => Result;
  renameTheme: (id: string, name: string) => Result;
  deleteTheme: (id: string) => void;
}

const uid = (p: string) => `${p}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
const EMPTY = { ok: false as const, error: '이름을 입력해 주세요.' };
const DUP = { ok: false as const, error: '이미 존재하는 이름입니다.' };

/** 글에 붙일 태그 목록(기기 로컬 저장). 이름 변경/삭제는 이미 발행된 글의 라벨에는 영향이 없다 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themes: [],

      addTheme: (raw) => {
        const name = cleanThemeName(raw);
        if (!name) return EMPTY;
        if (hasName(get().themes.map((t) => t.name), name)) return DUP;
        set((s) => ({ themes: [...s.themes, { id: uid('t'), name }] }));
        return { ok: true };
      },

      renameTheme: (id, raw) => {
        const name = cleanThemeName(raw);
        if (!name) return EMPTY;
        const list = get().themes;
        if (hasName(list.map((t) => t.name), name, list.findIndex((t) => t.id === id))) return DUP;
        set({ themes: list.map((t) => (t.id === id ? { ...t, name } : t)) });
        return { ok: true };
      },

      deleteTheme: (id) => set((s) => ({ themes: s.themes.filter((t) => t.id !== id) })),
    }),
    {
      name: 'themes_v1',
      version: 2,
      // v1의 하위 항목은 없앴으므로 태그 이름만 남긴다
      migrate: (old) => ({
        themes: ((old as { themes?: { id: string; name: string }[] })?.themes ?? []).map((t) => ({ id: t.id, name: t.name })),
      }),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ themes: s.themes }),
    }
  )
);
