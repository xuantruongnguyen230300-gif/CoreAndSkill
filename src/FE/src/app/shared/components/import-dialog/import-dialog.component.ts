import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Subscription, filter, map } from 'rxjs';

import { luuTepXuat } from '../../../core/http/tai-tep';
import type { KetQuaNhap, NguonNhapTep } from '../../../core/nhap-tep/nhap-tep.model';
import { displayFileSize, displayList, displayNumber } from '../../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../pipes/format/format-pipes';
import { CoreButton } from '../button/public-api';
import { CoreDialogLayout } from '../dialog/public-api';
import { CoreFormField } from '../form-field/public-api';
import { CoreIcon } from '../icon/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { KHOA_NHAP_TEP, cauLoiNhap, cauLoiTaiMau } from './import-dialog-loi';

/** `data` của `DialogService.open(CoreImportDialog, …)` — cấu hình của màn. Hộp không biết nguồn là HTTP hay bộ nhớ. */
export interface DuLieuHopNhap {
  readonly source: NguonNhapTep;
  /** Đuôi tệp nhận, có dấu chấm (`.xlsx`) — cho `accept`, hướng dẫn của ô và phép kiểm đuôi ở máy khách. */
  readonly extensions: readonly string[];
  /** Khoá dịch của tiêu đề; vắng thì `chung.nhapTep.tieuDe`. */
  readonly titleKey?: string;
}

let demForm = 0;

/**
 * Design/Components/ImportDialog.md — form nhập tệp dùng chung (ADR-0158 quyết định 19–25): ô Tệp (bắt buộc), nút *Tải tệp
 * mẫu*, [Huỷ] [Nhập]. Bấm Nhập thì nút đổi chữ *Đang xử lý*, form CHỜ tới khi việc nhập kết thúc rồi đóng và trả kết quả
 * (`DialogRef.close(KetQuaNhap)`); Huỷ và `Esc` đóng trả `null`. Trong lúc nhập không đóng được — không có endpoint huỷ việc
 * (quyết định 24). Lỗi cả tệp hiện ngay dưới ô Tệp, không hộp lỗi riêng (quyết định 23).
 *
 * Ô chọn tệp là PHẦN RIÊNG của hộp (quyết định 25): `input type="file"` thật, ẩn về hình, ngoài thứ tự `Tab`; điểm dừng là nút
 * *Chọn tệp…*. Kéo thả chỉ là đường thêm. Hộp không đọc nội dung tệp: nó đưa tệp cho `source.execute`.
 *
 * `ViewEncapsulation.None` (luật F55): style chạm nút `Button` nằm trong mẫu của chính component đó — để chữ *Đang xử lý* hiện
 * cạnh vòng quay thay vì bị che; mọi selector mở đầu bằng `core-import-dialog`.
 */
@Component({
  selector: 'core-import-dialog',
  imports: [TranslatePipe, CoreButton, CoreDialogLayout, CoreFormField, CoreIcon, CoreTooltip],
  templateUrl: './import-dialog.component.html',
  styleUrl: './import-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[attr.data-busy]': 'dangNhap() || null' },
})
export class CoreImportDialog {
  protected readonly ref = inject<DialogRef<KetQuaNhap | null>>(DialogRef);
  protected readonly du = inject<DuLieuHopNhap>(DIALOG_DATA);
  private readonly i18n = inject(TranslateService);
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  private readonly huy = inject(DestroyRef);

  protected readonly K = KHOA_NHAP_TEP;
  protected readonly idForm = `core-import-form-${demForm++}`;
  private readonly oTep = viewChild.required<ElementRef<HTMLInputElement>>('oTep');

  protected readonly tep = signal<File | null>(null);
  /** Tệp đã chọn có qua phép kiểm ở máy khách (đuôi, `limits`). Sai thì lỗi dưới ô và Nhập vẫn vô hiệu. */
  protected readonly tepHopLe = signal(true);
  protected readonly loi = signal<string | null>(null);
  protected readonly dangNhap = signal(false);
  protected readonly dangTaiMau = signal(false);
  protected readonly keoVao = signal(false);

  protected readonly accept = this.du.extensions.join(',');
  protected readonly coTheNhap = computed(() => this.tep() !== null && this.tepHopLe());
  protected readonly lyDoVoHieu = computed(() =>
    this.tep() === null ? this.i18n.instant(KHOA_NHAP_TEP.chuaChonTep) : '',
  );
  protected readonly coTep = computed(() => {
    const t = this.tep();
    return t ? displayFileSize(t.size, this.dinhDang) : '';
  });
  protected readonly daChon = computed(() => {
    const t = this.tep();
    return t ? this.i18n.instant(KHOA_NHAP_TEP.daChon, { ten: t.name }) : '';
  });
  /** Hướng dẫn của ô — đuôi nhận, cộng giới hạn khi nguồn có `limits` — nói TRƯỚC khi chọn. */
  protected readonly huongDan = computed(() => {
    const duoi = displayList(this.du.extensions, this.dinhDang);
    const cau = [this.i18n.instant(KHOA_NHAP_TEP.luatDuoi, { duoi })];
    const gh = this.du.source.limits;
    const dungLuong =
      gh?.maxFileBytes !== undefined ? displayFileSize(gh.maxFileBytes, this.dinhDang) : null;
    const soDong = gh?.maxRows !== undefined ? displayNumber(gh.maxRows, this.dinhDang) : null;
    if (dungLuong !== null && soDong !== null) {
      cau.push(this.i18n.instant(KHOA_NHAP_TEP.luatGioiHan, { dungLuong, soDong }));
    } else if (dungLuong !== null) {
      cau.push(this.i18n.instant(KHOA_NHAP_TEP.luatDungLuong, { dungLuong }));
    } else if (soDong !== null) {
      cau.push(this.i18n.instant(KHOA_NHAP_TEP.luatSoDong, { soDong }));
    }
    return cau.join(' ');
  });

  private dangKy: Subscription | null = null;

  constructor() {
    // `Esc` không đóng khi đang nhập; bấm nền không là đường đóng (`disableClose` của nơi mở).
    this.ref.keydownEvents
      .pipe(
        filter((e) => e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey),
        takeUntilDestroyed(this.huy),
      )
      .subscribe((e) => {
        e.preventDefault();
        this.huyForm();
      });
    // Đóng hộp (rời màn, điều hướng) thì ngừng hỏi việc nền — huỷ đăng ký lặng lẽ, không `complete`, không báo lỗi.
    this.huy.onDestroy(() => this.dangKy?.unsubscribe());
  }

  /** Huỷ, `Esc`: đóng không kết quả; không làm gì khi đang nhập. */
  protected huyForm(): void {
    if (!this.dangNhap()) this.ref.close(null);
  }

  /** Chọn từ hộp chọn tệp của hệ điều hành. Đặt lại `value` để chọn lại đúng tệp vừa bỏ vẫn phát `change`. */
  protected khiChon(e: Event): void {
    const o = e.target as HTMLInputElement;
    const f = o.files?.item(0) ?? null;
    o.value = '';
    if (f) this.datTep(f);
  }

  protected khiKeo(e: DragEvent, vao: boolean): void {
    if (this.dangNhap()) return;
    e.preventDefault();
    this.keoVao.set(vao);
  }

  /** Thả tệp: lấy tệp đầu tiên; đang nhập thì bỏ qua. */
  protected khiTha(e: DragEvent): void {
    e.preventDefault();
    this.keoVao.set(false);
    const f = this.dangNhap() ? null : (e.dataTransfer?.files.item(0) ?? null);
    if (f) this.datTep(f);
  }

  /** Chọn hay thả một tệp: lỗi cũ xoá; kiểm đuôi và `limits` ở máy khách — sai thì lỗi dưới ô, Nhập vẫn vô hiệu. */
  private datTep(f: File): void {
    this.tep.set(f);
    const loi = this.kiemMayKhach(f);
    this.tepHopLe.set(loi === null);
    this.loi.set(loi);
  }

  private kiemMayKhach(f: File): string | null {
    const ten = f.name.toLowerCase();
    if (!this.du.extensions.some((d) => ten.endsWith(d.toLowerCase()))) {
      const duoi = displayList(this.du.extensions, { ...this.dinhDang, type: 'disjunction' });
      return this.i18n.instant(KHOA_NHAP_TEP.saiDuoi, { duoi });
    }
    const toiDa = this.du.source.limits?.maxFileBytes;
    if (toiDa !== undefined && f.size > toiDa) {
      return this.i18n.instant('loi.CORE.FILE.TOO_LARGE', { MaxBytes: String(toiDa) });
    }
    return null;
  }

  /** Bỏ tệp (nút chỉ icon): về ô trống, xoá lỗi, focus về *Chọn tệp…*. */
  protected boTep(): void {
    this.tep.set(null);
    this.tepHopLe.set(true);
    this.loi.set(null);
    queueMicrotask(() =>
      this.oTep()
        .nativeElement.closest('core-import-dialog')
        ?.querySelector<HTMLElement>('[data-role="choose-file"]')
        ?.focus(),
    );
  }

  protected chonTep(): void {
    this.oTep().nativeElement.click();
  }

  protected taiMau(): void {
    if (this.dangNhap() || this.dangTaiMau()) return;
    this.dangTaiMau.set(true);
    this.dangKy = this.du.source
      .downloadTemplate()
      .pipe(map((res) => luuTepXuat(res)))
      .subscribe({
        error: (e: unknown) => {
          this.dangTaiMau.set(false);
          this.loi.set(cauLoiTaiMau(this.i18n, e));
        },
        complete: () => this.dangTaiMau.set(false),
      });
  }

  /** Bấm Nhập (hay `Enter` trong form): nhập ngay; xong thì đóng trả kết quả, lỗi thì hộp ở lại. */
  protected nhap(e: Event): void {
    e.preventDefault();
    const f = this.tep();
    if (!f || !this.coTheNhap() || this.dangNhap()) return;
    this.dangNhap.set(true);
    this.loi.set(null);
    let coViec = false;
    let coKetQua = false;
    this.dangKy = this.du.source.execute(f).subscribe({
      next: (sk) => {
        if (sk.type === 'progress') {
          coViec = true;
        } else {
          coKetQua = true;
          this.ref.close(sk.result);
        }
      },
      error: (loi: unknown) => this.hong(cauLoiNhap(this.i18n, loi, coViec)),
      // Nguồn hoàn tất mà không phát `result` là nguồn sai hợp đồng — không để nút đứng mãi ở *Đang xử lý*.
      complete: () => {
        if (!coKetQua) this.hong(this.i18n.instant(KHOA_NHAP_TEP.matTheoDoi));
      },
    });
  }

  private hong(cau: string | null): void {
    this.dangNhap.set(false);
    this.loi.set(cau);
  }
}
