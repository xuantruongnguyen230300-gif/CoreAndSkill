import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize, forkJoin, of, switchMap, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { QuyenVaiTro } from '../models/quyen-vai-tro.model';
import { VaiTro } from '../models/vai-tro.model';
import { VaiTroService } from '../services/vai-tro.service';
import {
  DichHoacLui,
  apLaiSauTai,
  coThayDoi,
  demOGo,
  dungCot,
  dungEntries,
  dungNhom,
  tapDaCap,
} from './bang-quyen-vai-tro';

/** Hai lời đọc đầu trang trả hai `version` khác nhau sau lần đọc lại duy nhất: không ghép tên cũ với token mới. */
class TokenLechError extends Error {}

/**
 * Trạng thái và MỌI luồng ghi quyền của trang chi tiết vai trò (chi-tiet-vai-tro.page; Design/Screens/11-vai-tro.md mục
 * *Chi tiết vai trò*) — tách khỏi page để giữ *.page.ts dưới ngưỡng dòng (fe-architecture.md §5, luật F22). Cấp ở
 * `providers` của page (ADR-0049) nên chết cùng màn.
 *
 * **Một token cho cả trang:** `GET /roles/{id}` và `GET …/permissions` đều trả `version` của vai trò; bằng nhau thì trang
 * giữ token đó, khác nhau thì đọc lại cả hai một lần (có lượt ghi xen giữa), vẫn khác thì trạng thái lỗi tải. Mỗi lượt ghi
 * thành công (`PUT /roles/{id}`, `PUT …/permissions`) thay token ngay — nên sửa tên khi bảng quyền còn ô chưa lưu không làm
 * lượt lưu quyền sau đó nhận 409.
 */
@Injectable()
export class ChiTietVaiTroStore {
  private readonly service = inject(VaiTroService);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  private id = '';

  // ---- Dữ liệu ----
  private readonly _vaiTro = signal<VaiTro | null>(null);
  readonly vaiTro = this._vaiTro.asReadonly();
  private readonly _quyen = signal<QuyenVaiTro | null>(null);
  private readonly _version = signal<string | null>(null);
  /** Token của cả trang — gửi lại ở mọi lượt ghi. */
  readonly version = this._version.asReadonly();
  /** Mốc của "đã đổi": tập `permissionId` máy chủ đang giữ (lần đọc gần nhất, hay tập vừa `PUT` 200). */
  private readonly goc = signal<ReadonlySet<string>>(new Set());
  /** Tập `permissionId` đang bật trên bảng — là `value` của `CheckMatrix`. */
  readonly value = signal<readonly string[]>([]);

  // ---- Trạng thái tải ----
  private readonly _dangTai = signal(true);
  readonly dangTai = this._dangTai.asReadonly();
  private readonly _khongTimThay = signal(false);
  readonly khongTimThay = this._khongTimThay.asReadonly();
  private readonly _loiTai = signal<{ readonly than: string | null } | null>(null);
  /** Tải hỏng: tiêu đề cố định luôn có; `than` là câu `dichLoiBatKy` — `null` với lớp lỗi xuyên suốt (interceptor đã hiện). */
  readonly loiTai = this._loiTai.asReadonly();
  private readonly _dangTaiLai = signal(false);
  /** Tải lại TRÊN dữ liệu cũ (sau 409, sau lưu hỏng): giữ hàng, khoá mọi ô, không quay lại thân trống. */
  readonly dangTaiLai = this._dangTaiLai.asReadonly();

  // ---- Trạng thái lưu ----
  private readonly _dangLuu = signal(false);
  readonly dangLuu = this._dangLuu.asReadonly();
  private readonly _loiLuu = signal<string | null>(null);
  readonly loiLuu = this._loiLuu.asReadonly();
  private readonly _xungDot = signal(false);
  readonly xungDot = this._xungDot.asReadonly();
  private readonly _oLoi = signal<readonly string[]>([]);
  /** Khoá ô tô viền lỗi: `messageParams.PermissionId` của `CORE.PERMISSION.NOT_FOUND`. */
  readonly oLoi = this._oLoi.asReadonly();
  private readonly _choXacNhanGo = signal<number | null>(null);
  /** Số ô bị gỡ đang chờ xác nhận; `null` = không hỏi. */
  readonly choXacNhanGo = this._choXacNhanGo.asReadonly();

  // ---- Dẫn xuất cho CheckMatrix ----
  private readonly dich: DichHoacLui = (khoa, duPhong) => {
    const d = this.translate.instant(khoa) as string;
    return d === khoa ? duPhong : d;
  };
  readonly cot = computed(() => {
    const q = this._quyen();
    return q ? dungCot(q, this.dich) : [];
  });
  readonly nhom = computed(() => {
    const q = this._quyen();
    const vt = this._vaiTro();
    if (!q || !vt) return [];
    return dungNhom(
      q,
      this.goc(),
      vt.isSystem,
      this.translate.instant('vaiTro.quyen.lyDoKhoaHeThong'),
      this.dich,
    );
  });
  readonly coDoi = computed(() => coThayDoi(this.goc(), new Set(this.value())));
  /** Tên bảng quyền (`label` của `CheckMatrix`) — cần tên vai trò. */
  readonly nhanBang = computed(() =>
    this.translate.instant('vaiTro.quyen.nhanBang', { ten: this._vaiTro()?.name ?? '' }),
  );

  /** Tải lần đầu, hay tải lại sau lỗi tải khi chưa có dữ liệu. */
  tai(id: string): void {
    this.id = id;
    this._dangTai.set(true);
    this._khongTimThay.set(false);
    this._loiTai.set(null);
    this.doiTuongDoc()
      .pipe(
        finalize(() => this._dangTai.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ vt, q }) => this.apDuLieu(vt, q),
        error: (err: unknown) => this.xuLyLoiTai(err),
      });
  }

  /** Nút "Thử lại" của khối lỗi: chưa có dữ liệu thì tải lần đầu, đã có thì tải lại giữ thay đổi. */
  thuLaiTai(): void {
    if (this._quyen()) this.taiLaiGiuThayDoi();
    else this.tai(this.id);
  }

  /** Hai lời đọc song song, một token: so `version`, lệch thì đọc lại một lần, vẫn lệch thì lỗi tải. */
  private doiTuongDoc(): Observable<{ vt: VaiTro; q: QuyenVaiTro }> {
    const doc$ = (): Observable<{ vt: VaiTro; q: QuyenVaiTro }> =>
      forkJoin({ vt: this.service.chiTiet(this.id), q: this.service.quyen(this.id) });
    return doc$().pipe(
      switchMap((r) =>
        r.vt.version === r.q.version
          ? of(r)
          : doc$().pipe(
              switchMap((r2) =>
                r2.vt.version === r2.q.version ? of(r2) : throwError(() => new TokenLechError()),
              ),
            ),
      ),
    );
  }

  private xuLyLoiTai(err: unknown): void {
    if (err instanceof ApiFailureError && err.body?.error.code === 'CORE.ROLE.NOT_FOUND') {
      this._khongTimThay.set(true);
      return;
    }
    this._loiTai.set({
      than:
        err instanceof TokenLechError
          ? cauLoiKhongPhaiApi(this.translate)
          : dichLoiBatKy(this.translate, err),
    });
  }

  /**
   * Áp dữ liệu mới TỪ MÁY CHỦ — lần đầu: bảng bằng mốc; các lần sau: giữ ô đã đổi theo `apLaiSauTai` (không bỏ thay đổi,
   * không tự lưu).
   */
  private apDuLieu(vt: VaiTro, q: QuyenVaiTro): void {
    const gocMoi = tapDaCap(q);
    const daCo = this._quyen() !== null;
    this.value.set(
      daCo ? apLaiSauTai(q, vt.isSystem, new Set(this.value()), this.goc()) : [...gocMoi],
    );
    this.goc.set(gocMoi);
    this._oLoi.set([]);
    this._vaiTro.set(vt);
    this._quyen.set(q);
    this._version.set(vt.version);
  }

  private taiLaiGiuThayDoi(): void {
    this._dangTaiLai.set(true);
    this._loiTai.set(null);
    this.doiTuongDoc()
      .pipe(
        finalize(() => this._dangTaiLai.set(false)),
        // Lượt ĐỌC chết cùng màn (fe-api-client.md §6.1); lệnh lưu cố ý chạy tới cùng.
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ vt, q }) => this.apDuLieu(vt, q),
        error: (err: unknown) => this.xuLyLoiTai(err),
      });
  }

  /** Nút "Tải lại" của banner xung đột: đọc lại cả hai, áp ô đã đổi lên bản mới để người dùng xem rồi mới lưu lần nữa. */
  taiLaiSauXungDot(): void {
    this._xungDot.set(false);
    this._loiLuu.set(null);
    this._dangTaiLai.set(true);
    this.doiTuongDoc()
      .pipe(
        finalize(() => this._dangTaiLai.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ vt, q }) => this.apDuLieu(vt, q),
        error: (err: unknown) =>
          this._loiLuu.set(
            dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)),
          ),
      });
  }

  /** Lưu xong hay hộp sửa nạp lại: vai trò mới mang token mới — thay ngay, không `GET` lại. Bảng quyền giữ nguyên ô chưa lưu. */
  thayVaiTro(moi: VaiTro): void {
    this._vaiTro.set(moi);
    this._version.set(moi.version);
  }

  // ---- Huỷ / lưu ----
  huyThayDoi(): void {
    this.value.set([...this.goc()]);
  }

  /** Gỡ ít nhất một ô đã cấp thì hỏi trước (câu mang SỐ ô bị gỡ); không gỡ thì gửi ngay. */
  yeuCauLuu(): void {
    if (this._dangLuu() || this._dangTaiLai()) return;
    const soGo = demOGo(this.goc(), new Set(this.value()));
    if (soGo > 0) this._choXacNhanGo.set(soGo);
    else this.guiLuu();
  }

  huyXacNhanGo(): void {
    this._choXacNhanGo.set(null);
  }

  xacNhanGo(): void {
    this._choXacNhanGo.set(null);
    this.guiLuu();
  }

  private guiLuu(): void {
    const q = this._quyen();
    const vt = this._vaiTro();
    const version = this._version();
    if (!q || !vt || version === null || this._dangLuu()) return;
    const daGui = new Set(this.value());
    this._dangLuu.set(true);
    this._loiLuu.set(null);
    this._xungDot.set(false);
    this._oLoi.set([]);
    this.service
      .luuQuyen(this.id, { version, entries: dungEntries(q, daGui) })
      .pipe(finalize(() => this._dangLuu.set(false)))
      .subscribe({
        next: (versionMoi) => {
          // Mốc dời về tập vừa gửi NGAY; ô tick thêm trong lúc `PUT` chạy vẫn là thay đổi chưa lưu.
          this.goc.set(daGui);
          this._version.set(versionMoi);
          this.toast.thanhCong(
            this.translate.instant('vaiTro.thongBao.luuQuyenThanhCong', { ten: vt.name }),
          );
          // Người lưu có thể vừa đổi quyền của chính mình: làm mới quyền + menu, không đợi tải lại trang.
          void this.auth.lamMoiPhien({ napLaiMenu: true });
        },
        error: (err: unknown) => this.xuLyLoiLuu(err),
      });
  }

  private xuLyLoiLuu(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._loiLuu.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const ma = err.body?.error.code;
    if (ma === 'CORE.CONCURRENCY.CONFLICT') {
      this._xungDot.set(true);
      return;
    }
    // Màn không có form: câu của khu lỗi chung do fe-ui-conventions.md §6.2 quyết — mã con trong `fieldErrors` thắng mã
    // gốc; không có mã con thì lùi về câu mã gốc.
    this._loiLuu.set(fieldErrorsText(this.translate, err));
    // Id lạ trong payload: card nêu đích danh ở `messageParams` (permissions.md §6 — 422, không `fieldErrors`) → tô viền ô.
    const permissionId =
      ma === 'CORE.PERMISSION.NOT_FOUND'
        ? err.body?.error.messageParams?.['PermissionId']
        : undefined;
    if (permissionId) this._oLoi.set([permissionId]);
  }
}
