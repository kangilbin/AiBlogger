import { cleanThemeName, allThemeLabels, applyThemeLabel, pickThemeLabel, hasName } from '@/utils/theme';

const themes = [
  { id: 't1', name: '여행' },
  { id: 't2', name: '맛집' },
];

describe('tag utils', () => {
  it('이름에서 / 를 제거하고 공백을 정리한다', () => {
    expect(cleanThemeName('  여행/ 국내  ')).toBe('여행 국내');
  });
  it('등록된 태그 이름을 모은다', () => {
    expect(allThemeLabels(themes)).toEqual(['여행', '맛집']);
  });
  it('기존 태그를 교체하고 일반 라벨은 유지한다', () => {
    const known = allThemeLabels(themes);
    expect(applyThemeLabel(['여행', '제주'], '맛집', known)).toEqual(['맛집', '제주']);
    expect(applyThemeLabel(['여행', '제주'], null, known)).toEqual(['제주']);
  });
  it('선택된 태그를 찾는다', () => {
    const known = allThemeLabels(themes);
    expect(pickThemeLabel(['맛집', '제주'], known)).toBe('맛집');
    expect(pickThemeLabel(['제주'], known)).toBeNull();
  });
  it('중복 이름을 찾는다', () => {
    expect(hasName(['여행', '맛집'], '여행')).toBe(true);
    expect(hasName(['여행', '맛집'], '여행', 0)).toBe(false);
  });
});
