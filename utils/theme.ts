import type { Theme } from '@/types';

/** 태그 이름 정리: '/'는 Blogger 라벨 주소를 헷갈리게 해서 제거하고 공백을 정돈 */
export function cleanThemeName(s: string): string {
  return s.replace(/\//g, ' ').replace(/\s+/g, ' ').trim();
}

/** 등록된 모든 태그 이름 */
export function allThemeLabels(themes: Theme[]): string[] {
  return themes.map((t) => t.name);
}

/** 같은 이름이 이미 있는지(대소문자 무시) */
export function hasName(names: string[], name: string, exceptIndex = -1): boolean {
  const n = name.toLowerCase();
  return names.some((x, i) => i !== exceptIndex && x.toLowerCase() === n);
}

/** labels에서 기존 태그를 걷어내고 선택한 태그를 맨 앞에 둠. next가 null이면 태그만 제거 */
export function applyThemeLabel(labels: string[], next: string | null, known: string[]): string[] {
  const set = new Set(known);
  const rest = labels.filter((l) => !set.has(l));
  return next ? [next, ...rest] : rest;
}

/** labels에서 선택된 태그(등록된 것 중 첫 번째) */
export function pickThemeLabel(labels: string[], known: string[]): string | null {
  return labels.find((l) => known.includes(l)) ?? null;
}
