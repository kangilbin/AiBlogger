import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

/**
 * 오래 걸리는 작업(글 생성, 발행)을 Android 포그라운드 서비스 안에서 실행한다.
 * 앱을 잠시 나가도 시스템이 네트워크를 끊지 않고, 알림 표시줄에 "작업 중" 알림이 뜬다(서버 푸시가 아닌 로컬 알림).
 * iOS·Expo Go·서비스 시작이 거부된 경우에는 그냥 바로 실행한다.
 */
const supported = Platform.OS === 'android' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const BackgroundService: typeof import('react-native-background-actions').default | null = supported
  ? require('react-native-background-actions').default
  : null;

/** 서비스는 떴는데 작업이 이 시간 안에 시작되지 않으면 서비스 없이 직접 실행한다 */
const TASK_START_TIMEOUT_MS = 3000;

export async function runInBackground<T>(desc: string, work: () => Promise<T>): Promise<T> {
  if (!BackgroundService) return work();

  return new Promise<T>((resolve, reject) => {
    let started = false;
    // 서비스 작업과 직접 실행 중 먼저 시작한 쪽만 work를 실행한다(중복 실행 방지)
    const direct = () => {
      if (started) return;
      started = true;
      work().then(resolve, reject);
    };
    // 작업이 끝나면(성공/실패) 라이브러리가 서비스를 자동으로 멈춘다
    const task = async () => {
      if (started) return;
      started = true;
      console.log('[background] 서비스 안에서 작업 시작');
      try {
        resolve(await work());
      } catch (e) {
        reject(e);
      }
    };
    BackgroundService.start(task, {
      taskName: 'aibloger-task',
      taskTitle: 'AI Bloger',
      taskDesc: desc,
      taskIcon: { name: 'ic_launcher', type: 'mipmap' },
      color: '#7C5CFA',
      linkingURI: 'aibloger://',
      foregroundServiceType: ['dataSync'],
    })
      .then(() => {
        console.log('[background] 포그라운드 서비스 시작됨');
        setTimeout(() => {
          if (started) return;
          console.warn('[background] 서비스 작업이 시작되지 않아 직접 실행');
          direct();
          BackgroundService.stop().catch(() => {});
        }, TASK_START_TIMEOUT_MS);
      })
      .catch((e: unknown) => {
        // 시작이 거부되면(권한 없음·앱이 백그라운드 등) 서비스 없이 그대로 실행
        console.warn('[background] 포그라운드 서비스 시작 실패, 일반 실행:', (e as { code?: string })?.code, (e as Error)?.message);
        direct();
      });
  });
}
