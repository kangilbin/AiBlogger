import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/stores/themeStore';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { Typo, SCREEN_PADDING } from '@/constants/styles';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ListRow } from '@/components/ui/ListRow';
import { TextField } from '@/components/ui/TextField';
import { Field } from '@/components/ui/Field';
import { Touchable } from '@/components/ui/Touchable';

export default function ThemesScreen() {
  const router = useRouter();
  const store = useThemeStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [nameDraft, setNameDraft] = useState('');

  const open = openId ? store.themes.find((t) => t.id === openId) : undefined;

  const show = (r: { ok: boolean; error?: string }) => {
    if (!r.ok) Alert.alert('확인해주세요', r.error);
    return r.ok;
  };

  const addTheme = () => {
    if (show(store.addTheme(newName))) setNewName('');
  };

  const openTheme = (id: string, name: string) => {
    setOpenId(id);
    setNameDraft(name);
  };

  const saveName = () => {
    if (open && nameDraft.trim() !== open.name) show(store.renameTheme(open.id, nameDraft));
  };

  const confirmDeleteTheme = () => {
    if (!open) return;
    Alert.alert('태그 삭제', `"${open.name}"를 삭제하시겠습니까?\n이미 발행한 글의 라벨은 그대로 유지됩니다.`, [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => { store.deleteTheme(open.id); setOpenId(null); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title={open ? open.name : '태그 관리'} onBack={() => (open ? setOpenId(null) : router.back())} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {open ? (
            <>
              <Field label="태그 이름">
                <TextField value={nameDraft} onChangeText={setNameDraft} onEndEditing={saveName} onBlur={saveName} maxLength={20} />
              </Field>

              <Button label="이 태그 삭제" variant="danger" onPress={confirmDeleteTheme} fullWidth />
            </>
          ) : (
            <>
              <Text style={Typo.caption}>
                글 작성 시 선택한 태그가 블로그 라벨로 지정됩니다. 이름을 변경하거나 삭제해도 이미 발행된 글의 라벨은 변경되지 않습니다.
              </Text>
              {store.themes.length === 0 && <Text style={styles.empty}>등록된 태그가 없습니다. 아래에서 추가해 주세요.</Text>}
              <View>
                {store.themes.map((t) => (
                  <ListRow
                    key={t.id}
                    title={t.name}
                    onPress={() => openTheme(t.id, t.name)}
                  />
                ))}
              </View>
              <View style={styles.addRow}>
                <TextField style={{ flex: 1 }} value={newName} onChangeText={setNewName} placeholder="태그 이름 (예: 여행)" maxLength={20} onSubmitEditing={addTheme} />
                <Button label="추가" onPress={addTheme} />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { paddingHorizontal: SCREEN_PADDING, paddingTop: 8, paddingBottom: 40, gap: 20 },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  empty: { ...Typo.body, color: Colors.textTertiary, textAlign: 'center', paddingVertical: 24 },
});
