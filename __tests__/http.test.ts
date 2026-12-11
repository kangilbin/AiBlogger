jest.mock('@/constants/config', () => ({ IS_MOCK: false }));
jest.mock('@/services/authService', () => ({ refreshAccessToken: jest.fn(), signOutGoogle: jest.fn() }));
jest.mock('@/services/session', () => ({ session: { getToken: jest.fn(() => 't'), expire: jest.fn(), save: jest.fn() } }));

import { googleFetch, isInsufficientScope } from '@/services/http';
import { session } from '@/services/session';
import { signOutGoogle } from '@/services/authService';

const res = (status: number, body: unknown) =>
  ({ status, ok: status < 400, clone() { return this; }, json: async () => body }) as unknown as Response;

const scopeError = {
  error: { code: 403, message: 'Request had insufficient authentication scopes.', details: [{ reason: 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' }] },
};

describe('권한 부족 403 처리', () => {
  beforeEach(() => jest.clearAllMocks());

  it('scope 부족 403만 권한 부족으로 판단한다', async () => {
    expect(await isInsufficientScope(res(403, scopeError))).toBe(true);
    expect(await isInsufficientScope(res(403, { error: { message: 'quota exceeded' } }))).toBe(false);
    expect(await isInsufficientScope(res(500, scopeError))).toBe(false);
  });

  it('scope 부족이면 로그아웃·세션 만료 후 에러를 던진다', async () => {
    global.fetch = jest.fn().mockResolvedValue(res(403, scopeError)) as unknown as typeof fetch;
    await expect(googleFetch('https://x')).rejects.toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(signOutGoogle).toHaveBeenCalled();
    expect(session.expire).toHaveBeenCalled();
  });

  it('다른 403은 그대로 돌려준다', async () => {
    global.fetch = jest.fn().mockResolvedValue(res(403, { error: { message: 'nope' } })) as unknown as typeof fetch;
    const r = await googleFetch('https://x');
    expect(r.status).toBe(403);
    expect(session.expire).not.toHaveBeenCalled();
  });
});
