import { ApiFailureError, ApiResult } from './api-result.model';
import { unwrapData } from './unwrap';

describe('unwrapData', () => {
  it('trả data khi envelope thành công', () => {
    const res: ApiResult<{ id: string }> = {
      success: true,
      data: { id: 'abc' },
      error: null,
      traceId: 't-1',
    };

    expect(unwrapData(res)).toStrictEqual({ id: 'abc' });
  });

  it('ném ApiFailureError mang theo envelope khi envelope thất bại — không trả undefined/mặc định', () => {
    const res: ApiResult<{ id: string }> = {
      success: false,
      data: null,
      error: {
        code: 'CORE.USER.NOT_FOUND',
        type: 'NotFound',
        message: 'Không tìm thấy người dùng.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't-2',
    };

    let loi: unknown;
    try {
      unwrapData(res);
    } catch (e) {
      loi = e;
    }

    expect(loi).toBeDefined();
    expect(loi).toBeInstanceOf(ApiFailureError);
    expect((loi as ApiFailureError).message).toBe('CORE.USER.NOT_FOUND');
    expect((loi as ApiFailureError).body).toBe(res);
  });
});
