import { DestroyRef, Injectable, Injector, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { map, takeUntil } from 'rxjs';

import { ApiFailureError } from '../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoi } from '../../core/http/dich-loi';
import { luuTepXuat } from '../../core/http/tai-tep';
import { HienLoiThaoTac } from '../../core/hien-loi/hien-loi-thao-tac';
import type { KetQuaNhap, NguonNhapTep } from '../../core/nhap-tep/nhap-tep.model';
import { ToastService } from '../../core/toast/toast.service';
import { DialogService } from '../components/dialog-host/dialog.service';
import {
  CoreImportDialog,
  type DuLieuHopNhap,
} from '../components/import-dialog/import-dialog.component';
import type { ToolbarActionEvent } from '../components/toolbar/public-api';
import { displayList, displayNumber } from '../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../pipes/format/format-pipes';

/** Cấu hình một màn khai cho luồng nhập — ADR-0158 quyết định 19. Quyền không nằm ở đây: màn ẩn nút Nhập theo quyền. */
export interface CauHinhLuongNhap {
  /** `id` của `ToolbarConfig.import` — luồng mở form khi `actionTriggered` mang `id` này; cũng là khoá `busy`. */
  readonly importId: string;
  readonly source: NguonNhapTep;
  /** Đuôi tệp nhận, có dấu chấm (`.xlsx`, `.csv`) — cho `accept` của ô chọn tệp và phép kiểm đuôi ở máy khách. */
  readonly extensions: readonly string[];
  /** Tải lại lưới, GIỮ TRANG — gọi khi có ít nhất một dòng được thêm. */
  readonly reload: () => void;
  /** Khoá dịch tiêu đề form; vắng thì `chung.nhapTep.tieuDe`. */
  readonly titleKey?: string;
}

/** Khoá câu của toast kết quả — nhóm `chung.nhapTep.*` (Toolbar.md mục *Nhập từ tệp — luồng của nơi dùng*). */
const KHOA = {
  daThem: 'chung.nhapTep.daThem',
  ketQua: 'chung.nhapTep.ketQua',
  cotBoQua: 'chung.nhapTep.cotBoQua',
  taiDongLoi: 'chung.nhapTep.taiDongLoi',
} as const;

const ID_TAI_DONG_LOI = 'tai-dong-loi';

/**
 * Luồng nhập tệp dùng chung (ADR-0158 quyết định 19–25): bấm nút Nhập → form nhập (`CoreImportDialog`) chọn tệp, có nút
 * tải tệp mẫu → form CHỜ tới khi nhập xong rồi đóng, trả kết quả → lưới tải lại, giữ trang → toast kết quả. Màn chỉ khai
 * `CauHinhLuongNhap`.
 *
 * Cấp ở `providers` của TRANG, như `ListStateStore`: vòng đời gắn với màn — rời màn thì form đóng, ngừng hỏi việc nền (việc
 * vẫn chạy trên máy chủ, kết quả không hiện lại; quyết định 24). Không gọi HTTP: mọi request đi qua hàm của nguồn.
 *
 * Lỗi cả tệp, lỗi việc nền và lỗi mạng hiện TRONG form — service chỉ còn lỗi của việc tải tệp dòng lỗi từ toast, sau khi
 * form đã đóng.
 */
@Injectable()
export class NhapTepService {
  private readonly i18n = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly hienLoi = inject(HienLoiThaoTac);
  private readonly hopThoai = inject(DialogService);
  private readonly injector = inject(Injector);
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  private readonly huy = inject(DestroyRef);

  private cauHinh: CauHinhLuongNhap | null = null;
  private readonly _dangMo = signal(false);
  /** Form đang mở. Bấm nút Nhập lần nữa lúc đó không mở form thứ hai. */
  readonly dangChay = this._dangMo.asReadonly();
  /**
   * Nối thẳng vào `toolbarBusy` của `DataGrid` (khoá là `importId`). Form giữ trạng thái đang xử lý của chính nó, nên nút
   * Nhập của thanh công cụ không có trạng thái `busy`: luôn `false`. Giữ để màn không phải đổi (ADR-0158 quyết định 21).
   */
  readonly busy = computed<Readonly<Record<string, boolean>>>(() =>
    this.cauHinh ? { [this.cauHinh.importId]: false } : {},
  );

  /** Gắn cấu hình của màn. Gọi một lần, trong constructor của trang. */
  connect(cauHinh: CauHinhLuongNhap): void {
    this.cauHinh = cauHinh;
  }

  /**
   * Xử lý `actionTriggered` của `Toolbar`: sự kiện của hành động khác (`id` ≠ `importId`) bị bỏ qua, nên gọi cho MỌI sự kiện
   * được. Sự kiện Nhập mở form nhập.
   */
  xuLy(suKien: ToolbarActionEvent): void {
    const cfg = this.cauHinh;
    if (!cfg || suKien.id !== cfg.importId || this._dangMo()) return;
    this._dangMo.set(true);
    const du: DuLieuHopNhap = {
      source: cfg.source,
      extensions: cfg.extensions,
      ...(cfg.titleKey === undefined ? {} : { titleKey: cfg.titleKey }),
    };
    const ref = this.hopThoai.open<KetQuaNhap | null, DuLieuHopNhap, CoreImportDialog>(
      CoreImportDialog,
      {
        size: 'md',
        data: du,
        // Escape, Huỷ do chính form xử lý (không đóng lúc đang nhập); bấm nền không là đường đóng.
        disableClose: true,
        // Không `first-field`: ô `input type="file"` ẩn có thể bị chọn làm ô đầu.
        initialFocus: '[data-role="choose-file"]',
        injector: this.injector,
        // Rời màn thì form gỡ ngay, kéo theo việc ngừng hỏi việc nền.
        destroyRef: this.huy,
      },
    );
    ref.closed.subscribe((kq) => {
      this._dangMo.set(false);
      if (kq) this.xong(cfg, kq);
    });
  }

  /**
   * Xong: lưới tải lại nếu có dòng được thêm, rồi toast — `thanhCong` khi sạch, `canhBao` khi có dòng lỗi, `thongTin` khi
   * chỉ có cột bị bỏ qua; có nút *Tải dòng lỗi* thì toast hiện lâu hơn (10 s), mọi toast đều tự tắt.
   */
  private xong(cfg: CauHinhLuongNhap, kq: KetQuaNhap): void {
    if (kq.succeeded > 0) cfg.reload();
    const n = displayNumber(kq.succeeded, this.dinhDang);
    const coLoi = kq.failedCount > 0;
    const coCotBo = kq.ignoredColumns.length > 0;
    if (!coLoi && !coCotBo) {
      this.toast.thanhCong(this.i18n.instant(KHOA.daThem, { n }));
      return;
    }
    const tai = coLoi && kq.resultFileId !== null ? cfg.source.downloadResultFile : undefined;
    const fileId = kq.resultFileId;
    const tieuDe = coLoi
      ? this.i18n.instant(KHOA.ketQua, { n, m: displayNumber(kq.failedCount, this.dinhDang) })
      : this.i18n.instant(KHOA.daThem, { n });
    const tuyChon = {
      ...(coCotBo
        ? {
            details: this.i18n.instant(KHOA.cotBoQua, {
              cot: displayList(kq.ignoredColumns, this.dinhDang),
            }),
          }
        : {}),
      ...(tai && fileId !== null
        ? { action: { id: ID_TAI_DONG_LOI, label: this.i18n.instant(KHOA.taiDongLoi) } }
        : {}),
    };
    const ref = coLoi ? this.toast.canhBao(tieuDe, tuyChon) : this.toast.thongTin(tieuDe, tuyChon);
    if (tai && fileId !== null) {
      // Không buộc vào vòng đời của màn: rời màn rồi bấm nút trên toast vẫn tải được. `takeUntil` dọn khi toast gỡ.
      ref.afterAction
        .pipe(takeUntil(ref.afterDismissed))
        .subscribe(() => this.taiDongLoi(tai, fileId));
    }
  }

  /** Tải tệp dòng lỗi — chạy sau khi form đã đóng, nên lỗi đi đường chuẩn (interceptor đã hiện thì thôi). */
  private taiDongLoi(tai: NonNullable<NguonNhapTep['downloadResultFile']>, fileId: string): void {
    tai(fileId)
      .pipe(map((res) => luuTepXuat(res)))
      .subscribe({ error: (e: unknown) => this.baoLoi(e) });
  }

  /** Lỗi mà interceptor không thấy thì hiện; interceptor đã hiện thì thôi — một lỗi, một chỗ hiện. */
  private baoLoi(e: unknown): void {
    if (daHienBoiInterceptor(e)) return;
    if (e instanceof ApiFailureError) {
      this.hienLoi.hien(dichLoi(this.i18n, e.body, e.status), e.status, e.body);
    } else {
      this.hienLoi.hien(cauLoiKhongPhaiApi(this.i18n), 0, null);
    }
  }
}

/**
 * `ApiFailureError` do `errorInterceptor` ném (đã mở hộp lỗi): từ một phản hồi HTTP lỗi — `status` khác 2xx — kể cả mất
 * kết nối (`status` 0, không envelope). Lỗi dựng tay không qua HTTP — envelope thất bại ở `unwrapData`, phản hồi sai hợp đồng
 * (`status` 2xx) — interceptor không thấy, nơi gọi phải hiện.
 */
function daHienBoiInterceptor(e: unknown): boolean {
  if (!(e instanceof ApiFailureError)) return false;
  if (e.status >= 200 && e.status < 300) return false;
  return !(e.status === 0 && e.body !== null);
}
