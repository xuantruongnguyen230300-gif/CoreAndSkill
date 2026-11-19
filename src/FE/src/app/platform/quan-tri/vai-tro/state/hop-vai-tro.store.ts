import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import { VaiTro } from '../models/vai-tro.model';
import { VaiTroService } from '../services/vai-tro.service';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';

/** Mã gốc hiện dưới ô — Design/Screens/11-vai-tro.md, bảng Mã lỗi → chỗ hiện ("FE tự gắn mã vào ô"). */
const MA_GOC_VAO_O: BangMaGocVaoO<HopVaiTroStore['form']> = { 'CORE.ROLE.NAME_DUPLICATE': 'name' };

/** Trần theo contracts/roles.md §2, §3 — chặn sớm; BE vẫn là nguồn phán quyết cuối. */
export const TRAN_TEN_VAI_TRO = 256;
export const TRAN_MO_TA_VAI_TRO = 500;

/** Việc page làm sau khi ghi thành công: tạo nhận `id` vai trò mới; sửa nhận vai trò đã đổi (mang `version` MỚI). */
export interface KetThucHopVaiTro {
  readonly daTao?: (id: string) => void;
  readonly daSua?: (daDoi: VaiTro) => void;
}

/**
 * Hộp "Thêm vai trò" / "Sửa vai trò" (Design/Screens/11-vai-tro.md) — DÙNG CHUNG cho danh sách (nút chính, mục "Sửa…"
 * của hàng) và trang chi tiết (nút "Sửa…" đầu trang); tách khỏi page để giữ *.page.ts dưới ngưỡng dòng
 * (fe-architecture.md §5, luật F22). Cấp ở `providers` của page (ADR-0049) nên chết cùng màn. Store là chủ ghi
 * DUY NHẤT của các tín hiệu dưới. Hộp sửa luôn gửi cả tên lẫn mô tả cùng `version` của vai trò được truyền vào
 * (roles.md §3: `description` vắng là ghi `null`, nên một hộp chỉ gửi tên sẽ xoá mất mô tả).
 */
@Injectable()
export class HopVaiTroStore {
  private readonly service = inject(VaiTroService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _hienThi = signal(false);
  readonly hienThi = this._hienThi.asReadonly();
  private readonly _dangSua = signal<VaiTro | null>(null);
  readonly dangSua = this._dangSua.asReadonly();
  private readonly _dangLuu = signal(false);
  readonly dangLuu = this._dangLuu.asReadonly();
  private readonly _daGui = signal(false);
  readonly daGui = this._daGui.asReadonly();
  private readonly _loi = signal<string | null>(null);
  readonly loi = this._loi.asReadonly();
  private readonly _xungDot = signal(false);
  /** 409 `CORE.CONCURRENCY.CONFLICT` — khuôn của màn người dùng và hồ sơ (Screens/10, 03). */
  readonly xungDot = this._xungDot.asReadonly();
  private readonly _lanNapLai = signal(0);
  /** Tăng mỗi lần Tải lại nạp xong bản mới — hộp lắng nghe để đưa focus về ô "Tên vai trò". */
  readonly lanNapLai = this._lanNapLai.asReadonly();
  private readonly _hienThiXacNhanHuy = signal(false);
  /** Dialog chỉ phát `dismissAttempted` khi `dirty` đang bật — nó KHÔNG tự đóng; tự đóng là mất dữ liệu. */
  readonly hienThiXacNhanHuy = this._hienThiXacNhanHuy.asReadonly();

  readonly form = this.fb.group({
    name: this.fb.control('', [Validators.required, Validators.maxLength(TRAN_TEN_VAI_TRO)]),
    description: this.fb.control('', [Validators.maxLength(TRAN_MO_TA_VAI_TRO)]),
  });

  tieuDe(): string {
    const vt = this.dangSua();
    return vt
      ? this.translate.instant('vaiTro.form.tieuDeSua', { ten: vt.name })
      : this.translate.instant('vaiTro.form.tieuDeTao');
  }

  /** Vai trò hệ thống không đổi tên được; mô tả đổi được (roles.md §3). */
  tenChiDoc(): boolean {
    return this.dangSua()?.isSystem ?? false;
  }

  loiTen(): string | null {
    return fieldErrorText(this.form.controls.name, this.daGui(), this.translate);
  }

  loiMoTa(): string | null {
    return fieldErrorText(this.form.controls.description, this.daGui(), this.translate);
  }

  moHopTao(): void {
    this.mo(null);
  }

  moHopSua(vt: VaiTro): void {
    this.mo(vt);
  }

  private mo(vt: VaiTro | null): void {
    this._dangSua.set(vt);
    this.form.reset({ name: vt?.name ?? '', description: vt?.description ?? '' });
    this._daGui.set(false);
    this._loi.set(null);
    this._xungDot.set(false);
    this._hienThi.set(true);
  }

  dong(): void {
    if (this.dangLuu()) return;
    this._hienThi.set(false);
  }

  /**
   * Nút "Huỷ" ở chân — một trong hai đường đóng của người dùng (Escape là đường kia; đầu hộp không nút ✕, bấm nền không
   * đóng — Fiori), nên đi cùng bảng *Hành vi khi người dùng đóng* của Dialog.md: đang lưu thì không gì xảy ra; form đã
   * sửa thì hỏi "rời trang?" (Screens/11: "Đóng hộp khi đã gõ dở: hộp xác nhận mức `ask`"); còn lại thì đóng.
   */
  huy(): void {
    if (this.dangLuu()) return;
    if (this.form.dirty) {
      this.onDismissAttempted();
      return;
    }
    this.dong();
  }

  onDismissAttempted(): void {
    this._hienThiXacNhanHuy.set(true);
  }

  huyXacNhanHuy(): void {
    this._hienThiXacNhanHuy.set(false);
  }

  xacNhanHuy(): void {
    this._hienThiXacNhanHuy.set(false);
    this.dong();
  }

  gui(xong: KetThucHopVaiTro): void {
    // Enter trong ô tên gửi ngầm; chặn gửi hai lần (lần hai nhận NAME_DUPLICATE giả).
    if (this.dangLuu()) return;
    this._daGui.set(true);
    this._loi.set(null);
    this._xungDot.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, description } = this.form.getRawValue();
    // Mô tả rỗng là vắng — BE ghi `null`.
    const moTa = description.trim() === '' ? undefined : description;
    const dangSua = this.dangSua();
    this._dangLuu.set(true);
    // Hai lời gọi trả kiểu Observable khác nhau (VaiTro vs {id}) — tách nhánh thay vì gộp vào một biến chung.
    if (dangSua) {
      this.service
        .sua(dangSua.id, { name, description: moTa, version: dangSua.version })
        .pipe(finalize(() => this._dangLuu.set(false)))
        .subscribe({
          next: (moi) => {
            this._hienThi.set(false);
            this.toast.thanhCong(
              this.translate.instant('vaiTro.thongBao.suaThanhCong', { ten: moi.name }),
            );
            xong.daSua?.(moi);
          },
          error: (err: unknown) => this.xuLyLoi(err),
        });
    } else {
      this.service
        .tao({ name, description: moTa })
        .pipe(finalize(() => this._dangLuu.set(false)))
        .subscribe({
          next: ({ id }) => {
            this._hienThi.set(false);
            this.toast.thanhCong(
              this.translate.instant('vaiTro.thongBao.taoThanhCong', { ten: name }),
            );
            xong.daTao?.(id);
          },
          error: (err: unknown) => this.xuLyLoi(err),
        });
    }
  }

  /**
   * Nút Tải lại của banner xung đột (Screens/11 §Trạng thái): GET bản mới kèm `version` mới (roles.md §5), NẠP tên và mô
   * tả từ máy chủ vào ô — bỏ giá trị đang nhập — và đưa form về chưa sửa; hộp đưa focus về ô theo `lanNapLai`. Người
   * dùng xem bản mới rồi mới Lưu lại. GET hỏng thì ô giữ nguyên. `taiLaiNen` để nền phía sau hiện bản mới của người khác;
   * `khiNap` cho nơi dùng thay token của mình (trang chi tiết).
   */
  taiLaiSauXungDot(taiLaiNen: () => void, khiNap?: (moi: VaiTro) => void): void {
    const vt = this.dangSua();
    if (!vt || this.dangLuu()) return;
    this._xungDot.set(false);
    this._dangLuu.set(true);
    taiLaiNen();
    this.service
      .chiTiet(vt.id)
      // Lượt ĐỌC chết cùng màn (fe-api-client.md §6.1) — store cấp ở `providers` của page.
      .pipe(
        finalize(() => this._dangLuu.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (moi) => {
          this._dangSua.set(moi);
          this.form.reset({ name: moi.name, description: moi.description ?? '' });
          this._daGui.set(false);
          this._lanNapLai.update((n) => n + 1);
          khiNap?.(moi);
        },
        error: (err: unknown) => this.xuLyLoi(err),
      });
  }

  private xuLyLoi(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._loi.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    // Hai mã cùng HTTP 409 — rẽ theo `code`, không theo status. Xung đột: KHÔNG gửi lại; ô giữ giá trị
    // đang nhập cho tới khi người dùng bấm Tải lại (`taiLaiSauXungDot`).
    if (err.body?.error.code === 'CORE.CONCURRENCY.CONFLICT') {
      this._xungDot.set(true);
      return;
    }
    // Mọi mã còn lại, KHÔNG lọc theo danh sách mã (fe-ui-conventions.md §6.2): NAME_DUPLICATE xuống
    // ô tên; `fieldErrors` xuống ô, mã chưa hiện ở ô nào lên banner; không mã nào → câu của mã gốc.
    this._loi.set(applyFormFailure(this.form, err, this.translate, MA_GOC_VAO_O));
  }
}
