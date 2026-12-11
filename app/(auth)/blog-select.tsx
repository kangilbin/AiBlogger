import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Linking, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { listBlogs } from '@/services/bloggerService';
import { errorMessage } from '@/services/errors';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { Radius, Typo } from '@/constants/styles';
import { Touchable } from '@/components/ui/Touchable';
import { BottomBar } from '@/components/ui/BottomBar';
import type { BlogInfo } from '@/types';
import { ScreenHeader } from '@/components/layout/ScreenHeader';

export default function BlogSelectScreen() {
  const router = useRouter();
  const { blog, selectBlog, logout } = useAuthStore();
  const [blogs, setBlogs] = useState<BlogInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      setBlogs(await listBlogs());
    } catch (e) {
      setError(errorMessage(e, '블로그 목록을 불러오지 못했습니다.'));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  // Blogger에서 블로그를 만들고 앱으로 돌아오면 자동으로 목록을 다시 불러옴
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') load(true); });
    return () => sub.remove();
  }, []);

  const pick = async (b: BlogInfo) => {
    await selectBlog(b);
    // 설정에서 들어왔으면 돌아가고, 최초 선택이면 홈으로 (돌아갈 화면이 없음)
    if (router.canGoBack()) router.back();
    else router.replace('/(main)');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 설정에서 들어온 경우(돌아갈 화면이 있고 이미 블로그가 선택됨)에만 닫기 버튼 표시 */}
      {blog && router.canGoBack() ? (
        <ScreenHeader onBack={() => router.back()} />
      ) : (
        <View style={{ height: 56 }} />
      )}
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={Typo.display}>글을 올릴 블로그를{'\n'}선택해 주세요</Text>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 48 }} />
        ) : error ? (
          <View style={styles.box}>
            <Text style={styles.err}>{error}</Text>
            <Button label="다시 시도" variant="secondary" onPress={() => load()} fullWidth />
          </View>
        ) : blogs.length === 0 ? (
          <View style={styles.box}>
            <Text style={Typo.heading}>만들어 둔 블로그가 없습니다</Text>
            <Text style={styles.desc}>
              글을 올리려면 구글 블로그가 만들어져 있어야 합니다. 1분 정도 소요됩니다.
            </Text>
            <View style={styles.steps}>
              <Text style={styles.step}>1. 아래 버튼으로 구글 블로그를 열고 같은 구글 계정으로 로그인</Text>
              <Text style={styles.step}>2. "블로그 만들기"에서 제목과 주소(영문)를 정하고 완료</Text>
              <Text style={styles.step}>3. 이 앱으로 돌아오면 자동으로 불러옵니다</Text>
            </View>
            <Button label="새로고침" variant="secondary" onPress={() => load()} fullWidth />
          </View>
        ) : (
          <View style={{ marginTop: 28 }}>
            {blogs.map((b) => {
              const selected = blog?.id === b.id;
              return (
                <Touchable key={b.id} style={[styles.item, selected && styles.itemOn]} onPress={() => pick(b)} pressScale={0.98}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemName, selected && styles.onInk]} numberOfLines={1}>{b.name}</Text>
                    <Text style={[styles.itemUrl, selected && styles.onInkSub]} numberOfLines={1}>
                      {b.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </Text>
                  </View>
                  {selected && <Text style={styles.itemTag}>사용 중</Text>}
                  <View style={[styles.go, selected && styles.goOn]}>
                    <Ionicons name="arrow-forward" size={18} color={selected ? Colors.textPrimary : Colors.textInverse} style={{ transform: [{ rotate: '-45deg' }] }} />
                  </View>
                </Touchable>
              );
            })}
            <Text style={styles.hint}>새 블로그를 만든 뒤 앱으로 돌아오면 목록에 자동으로 표시됩니다.</Text>
          </View>
        )}
      </ScrollView>
      <BottomBar>
        <Button
          label={blogs.length === 0 && !loading && !error ? '블로그 만들기' : '새 블로그 만들기'}
          variant={blogs.length === 0 && !loading && !error ? 'primary' : 'secondary'}
          onPress={() => Linking.openURL('https://www.blogger.com')}
          fullWidth
        />
        <Button label="다른 계정으로 로그인" variant="ghost" onPress={logout} fullWidth />
      </BottomBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    minHeight: 92, paddingVertical: 18, paddingLeft: 22, paddingRight: 18,
    marginBottom: 12, borderRadius: Radius.md,
    backgroundColor: Colors.bg, borderWidth: 1.5, borderColor: '#CFCBDD',
  },
  itemOn: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  itemName: { fontSize: 19, fontWeight: '700', letterSpacing: -0.4, color: Colors.textPrimary },
  itemUrl: { ...Typo.caption, marginTop: 4, color: Colors.textTertiary },
  onInk: { color: Colors.textInverse },
  onInkSub: { color: '#B9B5CC' },
  itemTag: { fontSize: 12, fontWeight: '600', color: '#B9B5CC' },
  go: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.textPrimary, alignItems: 'center', justifyContent: 'center' },
  goOn: { backgroundColor: Colors.textInverse },
  box: { gap: 14, marginTop: 28 },
  steps: { gap: 8, backgroundColor: Colors.fill, borderRadius: Radius.md, padding: 16 },
  step: { ...Typo.body, lineHeight: 22 },
  hint: { ...Typo.caption, color: Colors.textTertiary, marginTop: 12 },
  desc: { ...Typo.body, color: Colors.textSecondary },
  err: { ...Typo.body, color: Colors.error },
});
