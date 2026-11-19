import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import {
  coreTodayIso,
  type CoreDateRange,
} from '../../../../shared/components/calendar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import {
  type ChipLoc,
  chipGoDuoc,
  chipKhoa,
} from '../../../../shared/components/list-view/chip-loc';
import { displayDate } from '../../../../shared/pipes/format/format-date';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import {
  SO_NGAY_MAC_DINH,
  SO_NGAY_TOI_DA,
  type LoiKhoang,
  cungKhoang,
  docKhoangTuUrl,
  khoangMacDinh,
  kiemKhoang,
  sangThamSoApi,
} from '../models/khoang-thoi-gian';
import { TIEN_TO_THAO_TAC, lietKeThaoTac, nhanHoacMa } from '../models/nhan-nhat-ky';

/** Ba tiêu chí của panel — khoá là TÊN TRÊN DÂY (fe-architecture.md §2.8 luật 2). Hai đầu khoảng là ngày lịch `yyyy-MM-dd`. */
export interface LocNhatKy {
  readonly from: string;
  readonly to: string;
  readonly actionCode: string;
}

/** Trần độ dài của `actor`, `actionCode` ở API (contracts/audit-logs.md §1). */
const TRAN_DO_DAI = 100;

/** Khoá chip: hai chip của màn. */
export const CHIP_KHOANG = 'khoang';
export const CHIP_THAO_TAC = 'actionCode';

/**
 * Bộ lọc của màn Nhật ký hoạt động (Design/Screens/13-nhat-ky-hoat-dong.md): khoảng thời gian BẮT BUỘC, luôn có mặc
 * định 7 ngày; người làm đi qua ô tìm (`searchText` → `actor`); loại thao tác. Nối `CoreFilterState` vào
 * `ListStateStore` bằng `source`, `commit` (fe-architecture.md §2.8 luật 12). Cấp ở `providers` của page, cùng
 * `ListStateStore` — chết cùng màn (ADR-0049).
 *
 * Khoảng mặc định không lên URL; khoảng trên URL sai thì dùng mặc định và gỡ khỏi URL — không bao giờ gọi API với
 * khoảng sai (`gomUrl`, `truyVanGuiDi`).
 */
@Injectable()
export class LocNhatKyStore {
  private readonly list = inject<ListStateStore<unknown>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  private readonly dinhDang = inject(FORMAT_DEFAULTS);

  /** Hôm nay theo giờ máy, đọc MỘT lần lúc mở màn — khoảng mặc định tính lại mỗi lần mở. */
  readonly homNay = coreTodayIso();
  readonly macDinh: CoreDateRange = khoangMacDinh(this.homNay);
  readonly soNgayMacDinh = SO_NGAY_MAC_DINH;
  readonly soNgayToiDa = SO_NGAY_TOI_DA;

  readonly bo = new FilterState<LocNhatKy>(
    { from: this.macDinh.start, to: this.macDinh.end, actionCode: '' },
    {
      source: () => {
        const f = this.list.query().filters;
        const khoang = docKhoangTuUrl(f['from'], f['to']);
        const ma = hopLeMa(f['actionCode']);
        return {
          ...(khoang ? { from: khoang.start, to: khoang.end } : {}),
          ...(ma ? { actionCode: ma } : {}),
        };
      },
      commit: (v) => {
        const laMacDinh = v.from === this.macDinh.start && v.to === this.macDinh.end;
        this.list.setFilters({
          from: laMacDinh ? null : v.from,
          to: laMacDinh ? null : v.to,
          actionCode: v.actionCode,
        });
      },
    },
  );

  /** Khoảng ĐANG ÁP — luôn hợp lệ: URL sai thì là khoảng mặc định. */
  readonly khoangDangAp = computed<CoreDateRange>(() => {
    const a = this.bo.applied();
    return { start: a.from, end: a.to };
  });

  /** Khoảng ở bản nháp của panel; `null` khi còn thiếu một đầu. */
  readonly khoangNhap = computed<CoreDateRange | null>(() => {
    const d = this.bo.draft();
    return d.from && d.to ? { start: d.from, end: d.to } : null;
  });

  /** Lỗi dưới ô *Khoảng thời gian* — chỉ hiện khi bấm "Áp dụng" (mục *Kiểm tra dữ liệu*). */
  readonly loiKhoang = signal<LoiKhoang | null>(null);

  /** Mục của ô *Loại thao tác*, dựng từ nhánh nhãn đã nạp mỗi lần mở panel. */
  private readonly tuyChonThaoTac = signal<readonly CoreComboboxOption[]>([]);

  /** Gợi ý của ô: nhánh nhãn, cộng mã đang chọn nếu chưa có nhãn (mã của module chưa khai nhãn). */
  readonly luaChonThaoTac = computed<readonly CoreComboboxOption[]>(() => {
    const ds = this.tuyChonThaoTac();
    const ma = this.bo.draft().actionCode;
    return !ma || ds.some((o) => o.key === ma) ? ds : [...ds, { key: ma, label: ma }];
  });

  /** Số điều kiện NGƯỜI DÙNG đặt: khoảng đếm MỘT khi khác mặc định; không đếm ô tìm. */
  readonly soDieuKien = computed(
    () =>
      (cungKhoang(this.khoangDangAp(), this.macDinh) ? 0 : 1) +
      (this.bo.applied().actionCode ? 1 : 0),
  );

  /** Chip luôn có: khoảng thời gian, chỉ đọc. Rồi chip loại thao tác khi đã chọn. */
  readonly chips = computed<ChipLoc[]>(() => {
    const k = this.khoangDangAp();
    const ds: ChipLoc[] = [
      {
        key: CHIP_KHOANG,
        label: this.translate.instant('nhatKy.loc.chipThoiGian', {
          tu: displayDate(k.start, { ...this.dinhDang }),
          den: displayDate(k.end, { ...this.dinhDang }),
        }),
        removable: false,
        lockReason: this.translate.instant('nhatKy.loc.lyDoChipThoiGian'),
      },
    ];
    const ma = this.bo.applied().actionCode;
    if (ma) {
      ds.push({
        key: CHIP_THAO_TAC,
        label: this.translate.instant('nhatKy.loc.chipThaoTac', {
          nhan: nhanHoacMa(this.translate, TIEN_TO_THAO_TAC, ma),
        }),
      });
    }
    return ds;
  });
  readonly chipCoDinh = computed(() => chipKhoa(this.chips()));
  readonly chipGo = computed(() => chipGoDuoc(this.chips()));

  /** Cờ: lần mở panel kế tiếp là mở LẠI sau một lần "Áp dụng" bị từ chối — giữ bản nháp đang sửa. */
  private giuBanNhap = false;

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp, trừ khi đang mở lại sau lỗi. */
  moPanel(): void {
    this.tuyChonThaoTac.set(
      lietKeThaoTac(this.translate).map((m) => ({ key: m.ma, label: m.nhan, keywords: m.ma })),
    );
    if (this.giuBanNhap) {
      this.giuBanNhap = false;
      return;
    }
    this.loiKhoang.set(null);
    this.bo.edit();
  }

  /** Người dùng chọn hay xoá khoảng trong ô — vào bản nháp, chưa áp. */
  datKhoang(khoang: CoreDateRange | null): void {
    this.loiKhoang.set(null);
    this.bo.set('from', khoang?.start ?? '');
    this.bo.set('to', khoang?.end ?? '');
  }

  datThaoTac(ma: string | null): void {
    this.bo.set('actionCode', ma ?? '');
  }

  /**
   * "Áp dụng": kiểm khoảng trước. Sai thì KHÔNG áp, KHÔNG gọi API; `false` để page mở lại panel và đưa focus về ô.
   * `CoreFilter` luôn đóng sau `applied`, nên page mở lại — cờ `giuBanNhap` giữ bản nháp qua lần mở đó.
   */
  apDung(): boolean {
    const loi = kiemKhoang(this.khoangNhap());
    this.loiKhoang.set(loi);
    if (loi) {
      this.giuBanNhap = true;
      return false;
    }
    this.bo.apply();
    return true;
  }

  /** "Xoá hết" của panel: khoảng về mặc định, bỏ loại thao tác — bản nháp về mặc định VÀ áp ngay; không đụng ô tìm. */
  xoaHet(): void {
    this.loiKhoang.set(null);
    this.bo.resetDraft();
    this.bo.clearAll();
  }

  /** Gỡ chip loại thao tác — chip khoảng thời gian không gỡ được. */
  goChip(khoa: string): void {
    if (khoa === CHIP_THAO_TAC) this.bo.clear('actionCode');
  }

  /**
   * "Xoá bộ lọc" của khối rỗng: chữ ô tìm, loại thao tác, khoảng về mặc định — MỘT `applyQuery` (một lần ghi URL).
   * Thay cả tập `filters`, nên gửi lại mọi khoá ngoài panel.
   */
  xoaTatCa(): void {
    const khoaPanel = ['from', 'to', 'actionCode'];
    const conLai = Object.entries(this.list.query().filters).filter(
      ([k]) => !khoaPanel.includes(k),
    );
    this.list.applyQuery({ searchText: '', filters: Object.fromEntries(conLai) });
  }

  /**
   * Gọi MỘT lần lúc dựng page: URL mang khoảng sai (thiếu một đầu, đảo, quá trần, ngày lạ) hay mã quá dài thì gỡ
   * khỏi URL bằng một lần ghi `replaceUrl` — lần tải đầu chờ lần ghi này. Không có gì để gỡ thì không ghi.
   */
  gomUrl(): void {
    const f = this.list.query().filters;
    const goBo: Record<string, null> = {};
    const coKhoang = f['from'] !== undefined || f['to'] !== undefined;
    if (coKhoang && docKhoangTuUrl(f['from'], f['to']) === null) {
      goBo['from'] = null;
      goBo['to'] = null;
    }
    if (f['actionCode'] !== undefined && !hopLeMa(f['actionCode'])) goBo['actionCode'] = null;
    if (Object.keys(goBo).length > 0) this.list.setFilters(goBo);
  }

  /**
   * Truy vấn gửi lên dây: LUÔN mang `from`, `to` hợp lệ (URL sai → khoảng mặc định — kể cả khi Back đưa lại URL sai mà
   * `gomUrl` không chạy lại), `sortBy=occurredAt&sortDescending=true`; `actor` từ ô tìm, `actionCode` khi đã chọn.
   * Không `searchText` — API không có tham số đó.
   */
  truyVanGuiDi(q: GridQuery): GridQuery {
    const khoang = docKhoangTuUrl(q.filters['from'], q.filters['to']) ?? this.macDinh;
    const actor = q.searchText?.trim().slice(0, TRAN_DO_DAI);
    const ma = hopLeMa(q.filters['actionCode']);
    return {
      page: q.page,
      pageSize: q.pageSize,
      sortBy: 'occurredAt',
      sortDescending: true,
      filters: {
        ...sangThamSoApi(khoang),
        ...(actor ? { actor } : {}),
        ...(ma ? { actionCode: ma } : {}),
      },
    };
  }
}

/** Mã thao tác hợp lệ để lọc: không rỗng, không quá trần của API. */
function hopLeMa(ma: string | undefined): string | null {
  return ma && ma.length <= TRAN_DO_DAI ? ma : null;
}
