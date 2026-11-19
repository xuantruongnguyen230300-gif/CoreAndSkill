import {
  TIEN_TO_DOI_TUONG,
  TIEN_TO_THAO_TAC,
  lietKeThaoTac,
  nhanHoacMa,
  type DichNhanh,
} from './nhan-nhat-ky';

/** `instant` giống ngx-translate: khoá có thật trả câu hay nhánh, thiếu thì trả chính khoá. */
function dichTu(cay: Record<string, unknown>): DichNhanh {
  return {
    instant: (khoa) => {
      let nut: unknown = cay;
      for (const doan of khoa.split('.')) {
        if (nut === null || typeof nut !== 'object' || !(doan in nut)) return khoa;
        nut = (nut as Record<string, unknown>)[doan];
      }
      return nut;
    },
  };
}

const CAY = {
  nhatKy: {
    thaoTac: {
      core: {
        user: { login: 'Đăng nhập', lock: 'Khoá tài khoản', password_change: 'Đổi mật khẩu' },
        role: { create: 'Tạo vai trò' },
      },
    },
    doiTuong: { core: { user: 'Người dùng' } },
  },
};

describe('nhanHoacMa', () => {
  const dich = dichTu(CAY);

  it('mã có khoá: nhãn dịch; dấu chấm của mã là tầng của khoá, đoạn đuôi giữ nguyên dạng mã', () => {
    expect(nhanHoacMa(dich, TIEN_TO_THAO_TAC, 'core.user.password_change')).toBe('Đổi mật khẩu');
    expect(nhanHoacMa(dich, TIEN_TO_DOI_TUONG, 'core.user')).toBe('Người dùng');
  });

  it('thiếu khoá thì hiện mã thô — dòng của module chưa khai nhãn vẫn đọc được', () => {
    expect(nhanHoacMa(dich, TIEN_TO_THAO_TAC, 'hr.leave.approve')).toBe('hr.leave.approve');
  });

  it('khoá trỏ vào một nhánh (không phải câu) cũng coi là thiếu', () => {
    expect(nhanHoacMa(dich, TIEN_TO_THAO_TAC, 'core.user')).toBe('core.user');
  });
});

describe('lietKeThaoTac — lựa chọn của ô lọc dựng từ chính nhánh nhãn', () => {
  it('mỗi khoá lá là một mục: mã là đường dẫn nối dấu chấm, sắp theo nhãn', () => {
    const ds = lietKeThaoTac(dichTu(CAY));
    expect(ds.map((m) => m.ma).sort()).toEqual(
      ['core.role.create', 'core.user.lock', 'core.user.login', 'core.user.password_change'].sort(),
    );
    expect(ds.find((m) => m.ma === 'core.user.login')?.nhan).toBe('Đăng nhập');
    const nhan = ds.map((m) => m.nhan);
    expect(nhan).toEqual([...nhan].sort(new Intl.Collator('vi').compare));
  });

  it('thêm nhãn là thêm lựa chọn — không danh mục mã thứ hai', () => {
    const them = {
      nhatKy: {
        thaoTac: { ...CAY.nhatKy.thaoTac, hr: { leave: { approve: 'Duyệt đơn nghỉ' } } },
      },
    };
    expect(lietKeThaoTac(dichTu(them)).map((m) => m.ma)).toContain('hr.leave.approve');
  });

  it('nhánh nhãn chưa nạp (instant trả chính khoá) → danh sách rỗng, không ném', () => {
    expect(lietKeThaoTac(dichTu({}))).toEqual([]);
  });
});
