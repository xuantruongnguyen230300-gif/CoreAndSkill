import { TranslateService } from '@ngx-translate/core';

import { type KhaiBaoTruong } from './nhap-tep.model';
import { DINH_DANG_NGAY_MAC_DINH, dungPhanTrinhBay } from './phan-trinh-bay';

const translate = (bang: Record<string, string>): TranslateService =>
  ({ instant: (khoa: string) => bang[khoa] ?? khoa }) as unknown as TranslateService;

const TRUONG: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: 'hs.code', type: 'text', required: true },
  {
    key: 'consent',
    labelKey: 'hs.consent',
    type: 'boolean',
    required: false,
    options: [
      { code: 'true', labelKey: 'chung.co' },
      { code: 'false', labelKey: 'chung.khong' },
    ],
  },
  {
    key: 'gender',
    labelKey: 'hs.gender',
    type: 'choice',
    required: false,
    options: [{ code: 'male', labelKey: 'hs.gender.male' }],
  },
];

describe('dungPhanTrinhBay() — exports.md §2 Phần trình bày', () => {
  it('nhãn cột và nhãn từng mã của cột boolean, choice; khuôn ngày mặc định dd/MM/yyyy', () => {
    const t = translate({
      'hs.code': 'Mã học sinh',
      'hs.consent': 'Đồng ý',
      'chung.co': 'Có',
      'chung.khong': 'Không',
      'hs.gender': 'Giới tính',
      'hs.gender.male': 'Nam',
    });
    expect(dungPhanTrinhBay(TRUONG, t)).toEqual({
      labels: { code: 'Mã học sinh', consent: 'Đồng ý', gender: 'Giới tính' },
      options: { consent: { true: 'Có', false: 'Không' }, gender: { male: 'Nam' } },
      dateFormat: 'dd/MM/yyyy',
    });
    expect(DINH_DANG_NGAY_MAC_DINH).toBe('dd/MM/yyyy');
  });

  it('khoá chưa có bản dịch bị bỏ — không gửi khoá thô làm nhãn; cột không còn mã nào dịch được không có mục options', () => {
    const p = dungPhanTrinhBay(TRUONG, translate({ 'hs.code': 'Mã học sinh' }));
    expect(p.labels).toEqual({ code: 'Mã học sinh' });
    expect(p.options).toEqual({});
  });

  it('chuỗi dịch rỗng hay chỉ khoảng trắng coi như chưa dịch', () => {
    const p = dungPhanTrinhBay(TRUONG, translate({ 'hs.code': '  ' }));
    expect(p.labels).toEqual({});
  });

  it('khuôn ngày do nơi gọi chọn trong allowlist', () => {
    expect(dungPhanTrinhBay([], translate({}), 'dd.MM.yyyy').dateFormat).toBe('dd.MM.yyyy');
  });
});

describe('dungPhanTrinhBay() — errorColumn (ADR-0158 quyết định 43)', () => {
  it('nhãn cột Lỗi lấy từ khoá chung.nhapTep.cotLoi', () => {
    const p = dungPhanTrinhBay(TRUONG, translate({ 'chung.nhapTep.cotLoi': 'Lỗi' }));
    expect(p.errorColumn).toBe('Lỗi');
  });

  it('chưa có bản dịch thì vắng khoá — máy chủ dùng `errors`, không gửi khoá thô', () => {
    expect('errorColumn' in dungPhanTrinhBay(TRUONG, translate({}))).toBe(false);
  });
});
