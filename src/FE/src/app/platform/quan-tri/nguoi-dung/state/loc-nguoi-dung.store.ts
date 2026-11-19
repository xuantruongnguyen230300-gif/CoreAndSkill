import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY, Observable, catchError, map, of, switchMap } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import type { ChipLoc } from '../../../../shared/components/list-view/chip-loc';
import { chipGoDuoc } from '../../../../shared/components/list-view/chip-loc';
import { VaiTroService } from '../../vai-tro/services/vai-tro.service';
import { TraCuuVaiTroStore } from '../../vai-tro/state/tra-cuu-vai-tro.store';

/** Hai tiêu chí của panel lọc — khoá là TÊN TRÊN DÂY (fe-architecture.md §2.8 luật 2). `''` là "không lọc". */
export interface LocNguoiDung {
  readonly roleId: string;
  readonly status: string;
}

/** Giá trị `status` hợp lệ của hợp đồng (users.md §3, tham số `status`). Giá trị khác coi như không lọc. */
const TRANG_THAI_HOP_LE: readonly string[] = ['active', 'locked'];

/** Tên của vai trò đang lọc, kèm `id` mà tên đó thuộc về — chip chỉ vẽ khi `id` khớp URL. */
interface VaiTroDangLoc {
  readonly id: string;
  readonly ten: string;
}

/**
 * Bộ lọc của màn danh sách người dùng (Design/Screens/10-nguoi-dung.md): `CoreFilterState` nối vào
 * `ListStateStore` bằng hai hàm `source`, `commit` (fe-architecture.md §2.8 luật 12), tra tên vai trò cho
 * chip và ô chọn, và chip điều kiện. Tách khỏi `*.page.ts` để giữ tệp đó dưới ngưỡng dòng (luật F22).
 * Cấp ở `providers` của page, cùng `ListStateStore` — chết cùng màn (ADR-0049).
 *
 * Thiếu `core.role.read` thì `roleId` không thuộc tập điều kiện: `source` bỏ nó, `commit` không ghi nó,
 * nên không còn đường nào đưa nó lên URL hay lên dây từ panel.
 */
@Injectable()
export class LocNguoiDungStore {
  private readonly list = inject<ListStateStore<unknown>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly vaiTroService = inject(VaiTroService);
  private readonly translate = inject(TranslateService);

  readonly coQuyenXemVaiTro = computed(() => this.auth.coQuyen('core.role.read'));

  /** Kết quả tìm vai trò của ô chọn trong panel. Một thể hiện riêng — lý do ở đầu `TraCuuVaiTroStore`. */
  readonly tim = new TraCuuVaiTroStore(this.vaiTroService, this.translate);

  readonly bo = new FilterState<LocNguoiDung>(
    { roleId: '', status: '' },
    {
      source: () => {
        const f = this.list.query().filters;
        return {
          ...(this.coQuyenXemVaiTro() && f['roleId'] !== undefined ? { roleId: f['roleId'] } : {}),
          ...(f['status'] !== undefined && TRANG_THAI_HOP_LE.includes(f['status'])
            ? { status: f['status'] }
            : {}),
        };
      },
      commit: (v) =>
        this.list.setFilters({
          ...(this.coQuyenXemVaiTro() ? { roleId: v.roleId } : {}),
          status: v.status,
        }),
    },
  );

  /**
   * Khoá của panel mà URL đang mang nhưng không được phép đứng đó: `roleId` khi thiếu `core.role.read`,
   * `status` ngoài tập hợp lệ. `''` ở `status` cũng gỡ — không phải giá trị nào của tập.
   */
  private khoaKhongHopLe(filters: Readonly<Record<string, string>>): string[] {
    const ds: string[] = [];
    if (!this.coQuyenXemVaiTro() && filters['roleId']) ds.push('roleId');
    const trangThai = filters['status'];
    if (trangThai !== undefined && !TRANG_THAI_HOP_LE.includes(trangThai)) ds.push('status');
    return ds;
  }

  /**
   * Gọi MỘT lần lúc dựng page: gỡ khoá không hợp lệ khỏi URL bằng đúng một lần ghi (lần tải đầu chờ lần
   * ghi này nên không sinh request thừa). Không có gì để gỡ thì không ghi.
   */
  gomUrl(): void {
    const khoa = this.khoaKhongHopLe(this.list.query().filters);
    if (khoa.length > 0) this.list.setFilters(Object.fromEntries(khoa.map((k) => [k, null])));
  }

  /**
   * Truy vấn gửi lên dây (danh sách, xuất): bỏ `roleId` khi thiếu quyền, bỏ `status` ngoài tập hợp lệ —
   * kể cả khi Back đưa lại URL mang chúng (page tái dùng, `gomUrl` không chạy lại).
   */
  truyVanGuiDi(q: GridQuery): GridQuery {
    const bo = this.khoaKhongHopLe(q.filters);
    if (bo.length === 0) return q;
    return {
      ...q,
      filters: Object.fromEntries(Object.entries(q.filters).filter(([k]) => !bo.includes(k))),
    };
  }

  /** `roleId` đang lọc — ĐỌC từ URL qua `CoreFilterState`; thiếu `core.role.read` thì coi như không lọc. */
  private readonly roleIdDangLoc = computed(() => this.bo.applied().roleId || null);

  /**
   * SUY từ `roleId` trên URL mỗi lần URL đổi, không nạp một lần lúc dựng: Back/Forward tái dùng page
   * (fe-architecture.md §2.8 luật 1). `switchMap` huỷ lượt tra của `roleId` cũ; `toSignal` huỷ đăng
   * ký khi page bị huỷ (fe-api-client.md §6.1).
   */
  private readonly vaiTroDangLoc = toSignal(
    toObservable(this.roleIdDangLoc).pipe(
      switchMap((id) => (id ? this.traTenVaiTro(id) : of(null))),
    ),
    { initialValue: null },
  );

  private chuoiTimCuoi = '';

  /** Vai trò người dùng vừa chọn trong ô, chưa áp: ô cần biết nhãn của nó khi kết quả tìm đã đổi. */
  private readonly vuaChon = signal<VaiTroDangLoc | null>(null);

  /** Gợi ý của ô: kết quả tìm, cộng mục đang chọn ở bản nháp nếu chưa nằm trong đó. */
  readonly luaChon = computed<readonly CoreComboboxOption[]>(() => {
    const ds = this.tim.options();
    const id = this.bo.draft().roleId;
    if (!id || ds.some((o) => o.key === id)) return ds;
    const ten = this.tenCua(id);
    return ten === undefined ? ds : [...ds, { key: id, label: ten }];
  });

  /** Khoá truyền cho ô: `null` khi chưa biết tên → ô trống, không hiện khoá thô. */
  readonly giaTriO = computed(() => {
    const id = this.bo.draft().roleId;
    return id && this.luaChon().some((o) => o.key === id) ? id : null;
  });

  /** Số điều kiện NGƯỜI DÙNG đặt trong panel: không đếm chip đơn vị, không đếm từ khoá ô tìm. */
  readonly soDieuKien = this.bo.activeCount;

  /**
   * Chip của điều kiện đang bật. Không có chip đơn vị hiện hành: tên đơn vị đã ở thanh trên cùng (người dùng chốt
   * 2026-11-17, Screens/10 mục *Cây thành phần*).
   */
  readonly chips = computed<ChipLoc[]>(() => {
    const ds: ChipLoc[] = [];
    const q = this.list.query();
    if (q.searchText) {
      ds.push({
        key: 'searchText',
        label: this.translate.instant('nguoiDung.timKiem.nhan'),
        value: q.searchText,
      });
    }
    // So `id`: trong lúc tra tên của `roleId` mới, tên của lần lọc trước không được hiện dưới nó.
    const vaiTro = this.vaiTroDangLoc();
    if (vaiTro && vaiTro.id === this.roleIdDangLoc()) {
      ds.push({
        key: 'roleId',
        label: this.translate.instant('nguoiDung.loc.vaiTro'),
        value: vaiTro.ten,
      });
    }
    const trangThai = this.bo.applied().status;
    if (trangThai) {
      ds.push({
        key: 'status',
        label: this.translate.instant('nguoiDung.loc.trangThai'),
        value: this.translate.instant(
          trangThai === 'active' ? 'nguoiDung.trangThai.hoatDong' : 'nguoiDung.trangThai.daKhoa',
        ),
      });
    }
    return ds;
  });

  /** Chip gỡ được, dạng của `core-filter-chips`. */
  readonly chipGo = computed(() => chipGoDuoc(this.chips()));

  /**
   * Tên đã có trong gợi ý của ô lọc (người dùng vừa chọn từ đó) thì dùng luôn; chưa có (mở từ liên
   * kết, Back tới vai trò ngoài lượt tìm gần nhất) thì tra `GET /roles/{id}`. Tra hỏng → không vẽ
   * chip, không hộp thông báo lỗi (Design/Screens/10-nguoi-dung.md); `catchError` nằm TRONG `switchMap`.
   *
   * Tên tra được dùng cho chip VÀ ô lọc (cùng spec): ô chỉ biết nhãn của khoá từng có trong `luaChon`,
   * nên `seed` vai trò vừa tra vào gợi ý — thiếu bước này ô lọc hiện trống thay vì tên.
   */
  private traTenVaiTro(id: string): Observable<VaiTroDangLoc> {
    const daCo = this.tim.options().find((o) => o.key === id);
    if (daCo) return of({ id, ten: daCo.label });
    return this.vaiTroService.chiTiet(id).pipe(
      map((vt) => {
        this.tim.seed([vt]);
        return { id, ten: vt.name };
      }),
      catchError(() => EMPTY),
    );
  }

  private tenCua(id: string): string | undefined {
    const chon = this.vuaChon();
    if (chon?.id === id) return chon.ten;
    const dangLoc = this.vaiTroDangLoc();
    return dangLoc?.id === id ? dangLoc.ten : undefined;
  }

  // ---- Hành động của panel và chip ----
  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  moPanel(): void {
    this.vuaChon.set(null);
    this.bo.edit();
  }

  /** Lời tìm của ô chọn; nhớ chuỗi gần nhất để "Thử lại" phát lại đúng nó. */
  timVaiTro(text: string): void {
    this.chuoiTimCuoi = text;
    this.tim.timKiem(text);
  }

  thuLaiTim(): void {
    this.tim.timKiem(this.chuoiTimCuoi);
  }

  /** Người dùng chọn (hay bỏ chọn) một vai trò trong ô — mới vào bản nháp, chưa áp. */
  chonVaiTro(id: string | null): void {
    const ten = id ? this.tim.options().find((o) => o.key === id)?.label : undefined;
    this.vuaChon.set(id && ten !== undefined ? { id, ten } : null);
    this.bo.set('roleId', id ?? '');
  }

  /** "Xoá hết" của panel: bản nháp về trống VÀ áp ngay; không đụng từ khoá ô tìm (không thuộc panel). */
  xoaHet(): void {
    this.vuaChon.set(null);
    this.bo.resetDraft();
    this.bo.clearAll();
  }

  /**
   * Gỡ một chip: từ khoá đi qua `applyQuery` — MỘT lần ghi URL, không đợi nhịp ngừng gõ; điều kiện của
   * panel đi qua `CoreFilterState` (một lần `commit`).
   */
  goChip(khoa: string): void {
    if (khoa === 'searchText') {
      this.list.applyQuery({ searchText: '' });
    } else if (khoa === 'roleId' || khoa === 'status') {
      this.bo.clear(khoa);
    }
  }

  /**
   * "Xoá bộ lọc": từ khoá và mọi điều kiện của panel trong ĐÚNG MỘT `applyQuery` (một lần ghi URL, một
   * lần tải — luật 11). `applyQuery` thay cả tập `filters`, nên gửi lại mọi khoá ngoài panel (luật 12).
   * Cả hai khoá của panel đều gỡ, kể cả `roleId` còn trên URL khi thiếu `core.role.read`.
   */
  xoaTatCa(): void {
    const khoaPanel = ['roleId', 'status'];
    const conLai = Object.entries(this.list.query().filters).filter(
      ([khoa]) => !khoaPanel.includes(khoa),
    );
    this.list.applyQuery({ searchText: '', filters: Object.fromEntries(conLai) });
  }
}
