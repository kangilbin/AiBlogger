import { runInBackground } from '@/services/backgroundTask';

// jest 환경(iOS 기본값)에서는 포그라운드 서비스를 쓰지 않고 작업을 그대로 실행해야 한다
describe('runInBackground', () => {
  it('서비스를 쓸 수 없는 환경에서는 작업 결과를 그대로 돌려준다', async () => {
    await expect(runInBackground('테스트', async () => 42)).resolves.toBe(42);
  });
  it('작업이 실패하면 같은 오류를 던진다', async () => {
    await expect(runInBackground('테스트', async () => { throw new Error('실패'); })).rejects.toThrow('실패');
  });
});
