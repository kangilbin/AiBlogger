import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Radius, Typo } from '@/constants/styles';
import { Touchable } from '@/components/ui/Touchable';
import { useThemeStore } from '@/stores/themeStore';
import { allThemeLabels, applyThemeLabel, pickThemeLabel } from '@/utils/theme';

interface Props {
  labels: string[];
  onChange: (labels: string[]) => void;
  hideTitle?: boolean;
  /** true면 '선택 안 함'을 숨김(태그 필수) */
  required?: boolean;
}

/** 글에 붙일 태그 선택. 선택한 태그는 라벨 맨 앞에 들어감 */
export function ThemeSelector({ labels, onChange, hideTitle, required }: Props) {
  const router = useRouter();
  const themes = useThemeStore((s) => s.themes);
  const known = allThemeLabels(themes);

  // 현재 라벨 중 등록된 태그와 일치하는 것으로 선택 상태 복원
  const current = pickThemeLabel(labels, known);

  const select = (next: string | null) => onChange(applyThemeLabel(labels, next, known));

  const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
    <Touchable onPress={onPress} style={[styles.chip, on && styles.chipOn]} activeOpacity={0.7}>
      <Text style={[styles.label, on && styles.labelOn]}>{label}</Text>
    </Touchable>
  );

  return (
    <View style={{ gap: 8 }}>
      {!hideTitle && <Text style={styles.title}>태그</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {!required && <Chip label="선택 안 함" on={!current} onPress={() => select(null)} />}
        {themes.map((t) => (
          <Chip key={t.id} label={t.name} on={current === t.name} onPress={() => select(t.name)} />
        ))}
        <Touchable onPress={() => router.push('/themes')} style={[styles.chip, styles.manage]} activeOpacity={0.7}>
          <Text style={styles.manageLabel}>편집·추가</Text>
        </Touchable>
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  title: { ...Typo.body, fontWeight: '600' },
  row: { gap: 8, paddingRight: 8 },
  chip: { paddingHorizontal: 16, height: 40, justifyContent: 'center', borderRadius: Radius.pill, backgroundColor: Colors.fill },
  chipOn: { backgroundColor: Colors.textPrimary },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  labelOn: { color: Colors.textInverse },
  manage: { backgroundColor: Colors.primaryLight },
  manageLabel: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
});
