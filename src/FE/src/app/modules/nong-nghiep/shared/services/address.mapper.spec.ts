import { addressText } from '../models/address.model';
import { mapAddress, toAddressPayload } from './address.mapper';
import { mapCatalogRecord } from './catalog.mapper';

describe('address.mapper — địa chỉ đọc và ghi (card administrative-units.md §3)', () => {
  it('mapAddress giữ tên đã lưu, chi tiết và cờ inCatalog nguyên văn', () => {
    expect(
      mapAddress({
        provinceCode: '80',
        provinceName: 'Tỉnh Tây Ninh',
        wardCode: '28165',
        wardName: 'Xã Phước Lý',
        detail: null,
        inCatalog: false,
      }),
    ).toStrictEqual({
      provinceCode: '80',
      provinceName: 'Tỉnh Tây Ninh',
      wardCode: '28165',
      wardName: 'Xã Phước Lý',
      detail: null,
      inCatalog: false,
    });
  });

  it('toAddressPayload chỉ mang mã (không tên), cắt chi tiết, chi tiết rỗng thì null; mã giữ số 0 đầu', () => {
    expect(
      toAddressPayload({ provinceCode: '01', wardCode: '00001', addressDetail: '  Ấp Trong  ' }),
    ).toStrictEqual({ provinceCode: '01', wardCode: '00001', addressDetail: 'Ấp Trong' });
    expect(
      toAddressPayload({ provinceCode: '80', wardCode: '28165', addressDetail: '   ' }),
    ).toStrictEqual({ provinceCode: '80', wardCode: '28165', addressDetail: null });
  });

  it('toAddressPayload ném khi thiếu tỉnh hoặc xã — form phải chặn trước', () => {
    expect(() =>
      toAddressPayload({ provinceCode: null, wardCode: null, addressDetail: '' }),
    ).toThrow();
    expect(() =>
      toAddressPayload({ provinceCode: '80', wardCode: null, addressDetail: '' }),
    ).toThrow();
  });

  it('addressText nối "<chi tiết>, <xã>, <tỉnh>" và bỏ phần đầu khi chi tiết trống (DCH-AC-01.6)', () => {
    const base = { provinceName: 'Tỉnh Tây Ninh', wardName: 'Xã Phước Lý' };
    expect(addressText({ ...base, detail: 'Ấp Trong' })).toBe(
      'Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh',
    );
    expect(addressText({ ...base, detail: null })).toBe('Xã Phước Lý, Tỉnh Tây Ninh');
    expect(addressText({ ...base, detail: '  ' })).toBe('Xã Phước Lý, Tỉnh Tây Ninh');
  });
});

describe('catalog.mapper — phần chung của dòng danh mục (card catalog.md §0)', () => {
  const dto = {
    id: 'x',
    code: 'LUA',
    name: 'Lúa',
    isActive: true,
    source: 'ENTERPRISE',
    libraryKey: null,
    createdAt: '2026-11-28T08:20:11+00:00',
    createdBy: 'quantri',
    updatedAt: null,
    updatedBy: null,
    version: '51027',
  } as const;

  it('ENTERPRISE → enterprise, isActive → status, các trường còn lại giữ nguyên', () => {
    expect(mapCatalogRecord(dto)).toStrictEqual({
      id: 'x',
      code: 'LUA',
      name: 'Lúa',
      source: 'enterprise',
      status: 'active',
      libraryKey: null,
      createdAt: '2026-11-28T08:20:11+00:00',
      createdBy: 'quantri',
      updatedAt: null,
      updatedBy: null,
      version: '51027',
    });
  });

  it('INHERITED → inherited kèm libraryKey; isActive false → inactive', () => {
    const r = mapCatalogRecord({
      ...dto,
      source: 'INHERITED',
      libraryKey: 'crop-group.tt01.02',
      isActive: false,
    });
    expect(r.source).toBe('inherited');
    expect(r.status).toBe('inactive');
    expect(r.libraryKey).toBe('crop-group.tt01.02');
  });
});
