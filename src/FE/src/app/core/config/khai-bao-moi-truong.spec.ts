import { khaiBaoMoiTruong } from './khai-bao-moi-truong';

describe('khaiBaoMoiTruong', () => {
  it('trả nguyên giá trị', () => {
    const env = khaiBaoMoiTruong({
      production: true,
      apiBaseUrl: 'https://api.x.invalid/api/v1',
    });
    expect(env).toStrictEqual({
      production: true,
      apiBaseUrl: 'https://api.x.invalid/api/v1',
    });
  });

  it('thiếu khoá là lỗi BIÊN DỊCH (@ts-expect-error: dòng dưới mà biên dịch được thì spec này tự đỏ)', () => {
    // @ts-expect-error — thiếu apiBaseUrl bị kiểu từ chối
    khaiBaoMoiTruong({ production: true });
    expect(true).toBe(true);
  });

  it('khoá `tenantCode` của bản cũ là khoá lạ — lỗi BIÊN DỊCH: mã đơn vị không còn nhúng lúc build (ADR-0162 quyết định 4)', () => {
    khaiBaoMoiTruong({
      production: true,
      apiBaseUrl: 'https://api.x.invalid/api/v1',
      // @ts-expect-error — tenantCode không còn trong MoiTruong
      tenantCode: 'ACME',
    });
    expect(true).toBe(true);
  });
});
