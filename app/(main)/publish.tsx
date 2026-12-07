import React from 'react';
import {
  View, Text, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { usePostStore } from '@/stores/postStore';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Colors } from '@/constants/colors';
import { Radius, Typo, SCREEN_PADDING } from '@/constants/styles';
import { BottomBar } from '@/components/ui/BottomBar';
import { useShallow } from 'zustand/react/shallow';

export default function PublishScreen() {
  const router = useRouter();
  const { publishProgress, publish, resetForm, resultUrl } = usePostStore(
    useShallow((s) => ({ publishProgress: s.publishProgress, publish: s.publish, resetForm: s.resetForm, resultUrl: s.publishedUrl }))
  );
  const blog = useAuthStore((s) => s.blog);
  // 발행 완료 여부는 화면이 아니라 저장소가 들고 있다. 이 화면은 숨은 탭이라 한 번 열리면 계속 살아 있어서,
  // 화면 상태로 두면 다음 글을 발행할 때 이전 성공 화면이 그대로 떠 실제로는 발행되지 않는다

  const handlePublish = async () => {
    const res = await publish();
    if (res.ok) {
      return; // 성공 화면은 저장소의 publishedUrl로 표시됨
    } else if (res.code === 'SESSION_EXPIRED') {
      Alert.alert('로그인 필요', res.error); // 루트 레이아웃이 로그인 화면으로 이동시킴 (작성 중인 글은 유지됨)
    } else if (res.code === 'BLOG_NOT_SELECTED') {
      Alert.alert('블로그 선택 필요', res.error, [
        { text: '선택하기', onPress: () => router.push('/(auth)/blog-select') },
      ]);
    } else {
      Alert.alert('발행 실패', res.error);
    }
  };

  if (resultUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.success}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={44} color={Colors.textInverse} />
          </View>
          <Text style={styles.successTitle} numberOfLines={1}>발행 완료!</Text>
          <Text style={styles.successDesc}>블로그에 글이 등록되었습니다</Text>
        </View>
        <BottomBar>
          <Button
            label="블로그에서 보기"
            onPress={() => router.push({
              pathname: '/(main)/browser',
              params: { url: resultUrl, title: '발행된 글' },
            })}
            fullWidth
          />
          <Button
            label="링크 복사"
            variant="secondary"
            onPress={() => { Clipboard.setStringAsync(resultUrl); Alert.alert('복사됨', '클립보드에 복사되었습니다.'); }}
            fullWidth
          />
          <Button
            label="홈으로"
            variant="ghost"
            onPress={() => { resetForm(); router.replace('/(main)'); }}
            fullWidth
          />
        </BottomBar>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="발행" onBack={() => router.back()} />

      <View style={styles.content}>
        <Text style={Typo.display}>이 글을{'\n'}발행하시겠습니까?</Text>

        <View style={styles.blogCard}>
          <Text style={styles.blogLabel}>발행할 블로그</Text>
          <Text style={styles.blogName}>{blog?.name ?? '선택 안 됨'}</Text>
        </View>
      </View>

      <BottomBar>
        <Button label="발행하기" onPress={handlePublish} fullWidth />
      </BottomBar>

      <LoadingOverlay visible={!!publishProgress} message={publishProgress ?? ""} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { flex: 1, paddingHorizontal: SCREEN_PADDING, paddingTop: 8, gap: 24 },
  blogCard: { backgroundColor: Colors.fill, borderRadius: Radius.md, padding: 16, gap: 4 },
  blogLabel: Typo.caption,
  blogName: { ...Typo.heading },
  success: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  successIcon: { width: 88, height: 88, borderRadius: 44, backgroundColor: Colors.success, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  // 음수 자간이 Android에서 글자 폭을 좁게 측정해 마지막 글자가 줄바꿈되는 문제 방지
  successTitle: { ...Typo.display, letterSpacing: 0, textAlign: 'center' },
  successDesc: { ...Typo.body, fontSize: 16, color: Colors.textSecondary },
});
