import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { finalize, merge } from 'rxjs';

import { HienLoiThaoTac } from '../../../../core/hien-loi/hien-loi-thao-tac';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import {
  LoaiHopChiTiet,
  LoiTruongSuaNguoiDung,
  YeuCauVaiTroSua,
} from '../models/nguoi-dung-hop.model';
import { NguoiDung } from '../models/nguoi-dung.model';
import { NguoiDungService } from '../services/nguoi-dung.service';

/**
 * Mã gốc hiện dưới ô của hộp Sửa — Design/Screens/10-nguoi-dung.md, bảng Mã lỗi → chỗ hiện của màn
 * chi tiết ("FE tự gắn mã vào ô"). Câu mang `messageParams` (`{{Email}}`) của card.
 */
const MA_GOC_VAO_O_SUA: BangMaGocVaoO<HopChiTietNguoiDungStore['formSua']> = {
  'CORE.USER.EMAIL_DUPLICATED': 'email',
};

/**
 * Trạng thái CHUNG và MỌI luồng ghi của màn chi tiết người dùng (chi-tiet-nguoi-dung.page): Sửa (kèm tập vai trò —
 * ADR-0159 quyết định 12), Đặt lại mật khẩu, Khoá, Mở khoá, Buộc đăng xuất, Xoá — tách khỏi page để giữ *.page.ts dưới ngưỡng dòng
 * (fe-architecture.md §5, luật F22). Store cấp ở `providers` của page (ADR-0049) nên chết cùng màn.
 * Ba tín hiệu `dangGui`/`loiHop`/`xungDot` chỉ MỘT chủ ghi là store này — page không `.set()` vào
 * chúng. Component hộp KHÔNG biết store này: page truyền GIÁ TRỊ xuống bằng `input()` và nghe
 * `output()` để gọi hàm ở đây; `xong` là việc page làm sau khi ghi thành công (tải lại chi tiết).
 */
@Injectable()
export class HopChiTietNguoiDungStore {
  private readonly service = inject(NguoiDungService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  /**
   * Cổng hiện lỗi thao tác (`HienLoiThaoTac`) lấy lúc CẦN, không lúc dựng: thiếu provider `BEN_HIEN_LOI` (ADR-0142) thì lỗi
   * ở lần hiện lỗi đầu tiên — đúng hợp đồng của cổng đó — chứ không làm hỏng màn khi chưa có lỗi nào.
   */
  private readonly injector = inject(Injector);
  private readonly fb = inject(NonNullableFormBuilder);

  private readonly _hopDangMo = signal<LoaiHopChiTiet>(null);
  readonly hopDangMo = this._hopDangMo.asReadonly();
  private readonly _dangGui = signal(false);
  readonly dangGui = this._dangGui.asReadonly();
  private readonly _daGui = signal(false);
  readonly daGui = this._daGui.asReadonly();
  private readonly _loiHop = signal<string | null>(null);
  readonly loiHop = this._loiHop.asReadonly();
  private readonly _xungDot = signal(false);
  readonly xungDot = this._xungDot.asReadonly();
  private readonly _hienThiXacNhanHuy = signal(false);
  /** Hỏi xác nhận khi bị đóng lúc còn thay đổi chưa lưu — dùng chung cho cả ba hộp form. */
  readonly hienThiXacNhanHuy = this._hienThiXacNhanHuy.asReadonly();
  private readonly _lanGuiSai = signal(0);
  /** Tăng mỗi lần bấm gửi mà form không hợp lệ — hộp lắng nghe để đưa focus về ô sai đầu tiên. */
  readonly lanGuiSai = this._lanGuiSai.asReadonly();
  private readonly _hopXacNhanGo = signal<number | null>(null);
  /** Số vai trò sắp bị gỡ đang chờ xác nhận; `null` = không hỏi. */
  readonly hopXacNhanGo = this._hopXacNhanGo.asReadonly();
  private readonly _loiVaiTro = signal<string | null>(null);
  private readonly _hienThiXacNhanKhoa = signal(false);
  readonly hienThiXacNhanKhoa = this._hienThiXacNhanKhoa.asReadonly();
  private readonly _hienThiXacNhanBuocDangXuat = signal(false);
  readonly hienThiXacNhanBuocDangXuat = this._hienThiXacNhanBuocDangXuat.asReadonly();
  private readonly _hienThiXacNhanXoa = signal(false);
  readonly hienThiXacNhanXoa = this._hienThiXacNhanXoa.asReadonly();
  /** Lần xoá vừa gửi nhận `CORE.USER.NOT_FOUND`: tài khoản đã bị xoá nơi khác — đóng hộp là kết quả đã đạt. */
  private xoaKhongCon = false;
  /** Yêu cầu sửa đang chờ người dùng xác nhận gỡ vai trò — chốt lúc bấm, gửi đúng bản đó khi xác nhận. */
  private yeuCauCho: { nd: NguoiDung; roleIds: readonly string[]; xong: () => void } | null = null;

  /**
   * `roleIds` KHÔNG mang tập đang chọn (tập đó do `GanVaiTroChonStore` giữ cùng ô chọn): control này chỉ là chỗ nhận
   * `fieldErrors["RoleIds"]` của máy chủ để hiện dưới ô "Vai trò" (Screens/10, bảng mã lỗi).
   */
  readonly formSua = this.fb.group({
    email: this.fb.control('', [Validators.required, Validators.email]),
    fullName: this.fb.control('', [Validators.required, Validators.maxLength(200)]),
    roleIds: this.fb.control<readonly string[]>([]),
  });
  readonly formDatLai = this.fb.group({
    tempPassword: this.fb.control('', [Validators.required]),
  });

  /** Nhịp đổi trạng thái của hai form: control không phải signal, cần nó để `computed` tính lại. */
  private readonly nhipForm = signal(0);

  readonly loiSua = computed<LoiTruongSuaNguoiDung>(() => {
    this.nhipForm();
    const daGui = this.daGui();
    const c = this.formSua.controls;
    return {
      email: fieldErrorText(c.email, daGui, this.translate),
      fullName: fieldErrorText(c.fullName, daGui, this.translate),
      // Ô "Vai trò" rỗng (phía máy khách) thắng; không thì lỗi của máy chủ gắn vào control.
      roleIds: this._loiVaiTro() ?? fieldErrorText(c.roleIds, daGui, this.translate),
    };
  });

  readonly loiMatKhau = computed<string | null>(() => {
    this.nhipForm();
    return fieldErrorText(this.formDatLai.controls.tempPassword, this.daGui(), this.translate);
  });

  constructor() {
    merge(this.formSua.events, this.formDatLai.events)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.nhipForm.update((n) => n + 1));
  }

  // ---- Mở / đóng ----
  moHopSua(nd: NguoiDung): void {
    this.xoaDauVetHop();
    this.formSua.reset({ email: nd.email ?? '', fullName: nd.fullName, roleIds: [] });
    this._hopDangMo.set('sua');
  }

  /** Người dùng đổi tập vai trò: câu "bắt buộc" phía máy khách không còn đúng. */
  xoaLoiVaiTro(): void {
    this._loiVaiTro.set(null);
  }

  moHopDatLai(): void {
    this.xoaDauVetHop();
    this.formDatLai.reset({ tempPassword: '' });
    this._hopDangMo.set('dat-lai');
  }

  /**
   * Ba tín hiệu dùng chung (`daGui`, `loiHop`, `xungDot`) không thuộc hộp nào — lần khoá lỗi hay hộp
   * trước để lại gì thì hộp mở sau mang theo cái đó. Mọi đường MỞ một hộp phải gọi hàm này trước.
   */
  private xoaDauVetHop(): void {
    this._daGui.set(false);
    this._loiHop.set(null);
    this._xungDot.set(false);
    this._loiVaiTro.set(null);
  }

  /** Đóng KHÔNG điều kiện và xoá mọi dấu vết của lần mở trước. */
  dongTatCa(): void {
    this._hopDangMo.set(null);
    this.xoaDauVetHop();
  }

  /** Người dùng đóng hộp — bị khoá khi đang gửi. */
  dong(): void {
    if (this.dangGui()) return;
    this.dongTatCa();
  }

  // Dialog chỉ phát `dismissAttempted` khi `dirty` đang bật — nó KHÔNG tự đóng; tự đóng thì mất dữ liệu.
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

  // ---- Đặt lại mật khẩu ----
  guiDatLai(nd: NguoiDung, xong: () => void): void {
    // Chặn gửi hai lần (Enter ngầm ở form một ô, bấm đúp): hai POST cùng version → 409 giả.
    if (this.dangGui()) return;
    this._daGui.set(true);
    this._loiHop.set(null);
    if (this.formDatLai.invalid) {
      this.formDatLai.markAllAsTouched();
      this._lanGuiSai.update((n) => n + 1);
      return;
    }
    this._dangGui.set(true);
    this.service
      .datLaiMatKhau(nd.id, {
        tempPassword: this.formDatLai.getRawValue().tempPassword,
        version: nd.version,
      })
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this.dongTatCa();
          this.toast.thanhCong(
            this.translate.instant('nguoiDung.thongBao.datLaiThanhCong', {
              tenDangNhap: nd.userName,
            }),
          );
          xong();
        },
        error: (err: unknown) => this.xuLyLoi(err, 'dat-lai'),
      });
  }

  // ---- Sửa: hồ sơ VÀ tập vai trò, một lời gọi (users.md §6, §7; ADR-0159 quyết định 12) ----
  /**
   * `vaiTro` nói hộp nộp tập vai trò thế nào: `sua` — người dùng sửa được ô chọn; `tapDich` là tập đích, gồm cả vai trò
   * hệ thống đứng ngoài ô chọn khi xem chính mình (users.md §7); `giu` — ô chỉ đọc hay đích mang cờ quản trị đơn vị: gửi lại
   * ĐÚNG tập hiện có (roleIds bắt buộc nên form quên gửi thành lỗi 400, không thành lệnh gỡ).
   *
   * Ô chọn rỗng thì không gửi (luật S34: tài khoản không mang cờ cần ít nhất một vai trò) — kể cả tài khoản cũ không vai trò
   * chỉ sửa email. Gỡ bớt vai trò nào thì hỏi xác nhận trước; không gỡ thì gửi ngay. `xong` chạy sau khi lưu thành công —
   * nơi gọi lo tải lại.
   */
  yeuCauSua(nd: NguoiDung, vaiTro: YeuCauVaiTroSua, xong: () => void): void {
    // Chặn gửi hai lần (Enter ngầm, bấm đúp): hai lần cùng version → 409 giả.
    if (this.dangGui()) return;
    // Bấm Lưu là bắt đầu một lần gửi MỚI: câu lỗi/xung đột của lần trước không được sống tiếp.
    this._daGui.set(true);
    this._loiHop.set(null);
    this._xungDot.set(false);
    this._loiVaiTro.set(null);
    const thieuVaiTro = vaiTro.kieu === 'sua' && vaiTro.tapDich.length === 0;
    if (thieuVaiTro) this._loiVaiTro.set(this.translate.instant('chung.batBuoc'));
    if (this.formSua.invalid || thieuVaiTro) {
      this.formSua.markAllAsTouched();
      this._lanGuiSai.update((n) => n + 1);
      return;
    }
    const roleIds = vaiTro.kieu === 'sua' ? vaiTro.tapDich : nd.roles.map((r) => r.id);
    const dich = new Set(roleIds);
    const soGo = nd.roles.filter((r) => !dich.has(r.id)).length;
    if (soGo > 0) {
      this.yeuCauCho = { nd, roleIds, xong };
      this._hopXacNhanGo.set(soGo);
      return;
    }
    this.guiSua(nd, roleIds, xong);
  }

  huyXacNhanGo(): void {
    this.yeuCauCho = null;
    this._hopXacNhanGo.set(null);
  }

  xacNhanGoVaiTro(): void {
    const cho = this.yeuCauCho;
    this.huyXacNhanGo();
    if (cho) this.guiSua(cho.nd, cho.roleIds, cho.xong);
  }

  private guiSua(nd: NguoiDung, roleIds: readonly string[], xong: () => void): void {
    if (this.dangGui()) return;
    const { email, fullName } = this.formSua.getRawValue();
    this._dangGui.set(true);
    this._loiHop.set(null);
    this.service
      .suaThongTin(nd.id, { email, fullName, roleIds: [...roleIds], version: nd.version })
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this.dongTatCa();
          this.toast.thanhCong(this.translate.instant('nguoiDung.thongBao.suaThanhCong'));
          xong();
        },
        error: (err: unknown) => this.xuLyLoi(err, 'sua'),
      });
  }

  // ---- Khoá / mở khoá ----
  moXacNhanKhoa(): void {
    this.xoaDauVetHop();
    this._hienThiXacNhanKhoa.set(true);
  }

  huyXacNhanKhoa(): void {
    if (this.dangGui()) return;
    this._hienThiXacNhanKhoa.set(false);
    this.xoaDauVetHop();
  }

  xacNhanKhoa(nd: NguoiDung, xong: () => void): void {
    // Chặn gửi hai lần (Enter ngầm ở form một ô, bấm đúp): hai POST cùng version → 409 giả.
    if (this.dangGui()) return;
    this._dangGui.set(true);
    this._loiHop.set(null);
    this.service
      .khoa(nd.id, { version: nd.version })
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this._hienThiXacNhanKhoa.set(false);
          this.toast.thanhCong(
            this.translate.instant('nguoiDung.thongBao.khoaThanhCong', {
              tenDangNhap: nd.userName,
            }),
          );
          xong();
        },
        error: (err: unknown) => {
          // Hộp xác nhận khoá không có chỗ hiện `xungDot`, và gửi lại cùng `version` cũ sẽ xung đột
          // mãi: cảnh báo, đóng hộp, tải lại để lấy version mới — giống mở khoá.
          if (this.laXungDot(err)) {
            this._hienThiXacNhanKhoa.set(false);
            this.canhBaoXungDot(xong);
            return;
          }
          this.xuLyLoi(err, null);
        },
      });
  }

  moKhoa(nd: NguoiDung, xong: () => void): void {
    // Bấm đúp phát hai POST cùng `version`: bản đầu làm `version` đổi, bản hai nhận 409 GIẢ.
    if (this.dangGui()) return;
    this._dangGui.set(true);
    this.service
      .moKhoa(nd.id, { version: nd.version })
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this.toast.thanhCong(
            this.translate.instant('nguoiDung.thongBao.moKhoaThanhCong', {
              tenDangNhap: nd.userName,
            }),
          );
          xong();
        },
        error: (err: unknown) => {
          if (this.laXungDot(err)) {
            this.canhBaoXungDot(xong);
            return;
          }
          // Request mang `MAN_TU_HIEN_LOI` — thông báo này là chỗ hiện duy nhất: toast `loi` (4xx), `canhBao` (429),
          // hộp khi mất kết nối; `traceId` đi kèm (fe-api-client.md §1.1). Lớp lỗi xuyên suốt thì interceptor đã hiện
          // rồi: câu `null`, không hiện lần hai.
          const cau = this.cauLoi(err);
          if (cau !== null) {
            const api = err instanceof ApiFailureError ? err : null;
            this.injector.get(HienLoiThaoTac).hien(cau, api?.status ?? 0, api?.body ?? null);
          }
        },
      });
  }

  // ---- Buộc đăng xuất (users.md §14, ADR-0160): hộp xác nhận mức `warning`, lỗi hiện trong chính hộp ----
  moXacNhanBuocDangXuat(): void {
    this.xoaDauVetHop();
    this._hienThiXacNhanBuocDangXuat.set(true);
  }

  huyXacNhanBuocDangXuat(): void {
    if (this.dangGui()) return;
    this._hienThiXacNhanBuocDangXuat.set(false);
    this.xoaDauVetHop();
  }

  /**
   * Thành công: đóng hộp, `Toast` `success`, `xong` tải lại — thao tác ĐỔI `version` của tài khoản. Mọi lỗi (luật 3, luật 4
   * của Khoá, `NOT_FOUND`, 429) hiện trong chính hộp, hộp không tự đóng; không có `version` nên không có ca xung đột.
   */
  xacNhanBuocDangXuat(nd: NguoiDung, xong: () => void): void {
    if (this.dangGui()) return;
    this._dangGui.set(true);
    this._loiHop.set(null);
    this.service
      .buocDangXuat(nd.id)
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this._hienThiXacNhanBuocDangXuat.set(false);
          this.toast.thanhCong(
            this.translate.instant('nguoiDung.thongBao.buocDangXuatThanhCong', {
              tenDangNhap: nd.userName,
            }),
          );
          xong();
        },
        error: (err: unknown) => {
          // Hộp xác nhận chỉ có chỗ cho một khối lỗi: xung đột (lần thử lại duy nhất của máy chủ cũng trượt) hiện như lỗi thường.
          if (this.laXungDot(err))
            this._loiHop.set(this.translate.instant('loi.CORE.CONCURRENCY.CONFLICT'));
          else this.xuLyLoi(err, null);
        },
      });
  }

  // ---- Xoá (users.md §10; Screens/10 *Xoá một người dùng*) ----
  moXacNhanXoa(): void {
    this.xoaDauVetHop();
    this.xoaKhongCon = false;
    this._hienThiXacNhanXoa.set(true);
  }

  /**
   * Huỷ hay đóng hộp xác nhận xoá — bị khoá khi đang gửi. Lần gửi trước nhận `NOT_FOUND` thì `khiKhongCon` chạy: danh
   * sách tải lại và bỏ id khỏi lựa chọn, trang chi tiết tải lại ra `record-not-found` (bảng *Mã lỗi → chỗ hiện*).
   */
  huyXacNhanXoa(khiKhongCon: () => void): void {
    if (this.dangGui()) return;
    const khongCon = this.xoaKhongCon;
    this.xoaKhongCon = false;
    this._hienThiXacNhanXoa.set(false);
    this.xoaDauVetHop();
    if (khongCon) khiKhongCon();
  }

  /**
   * Xoá không mang `version` nên `CONFLICT` gửi lại được: toast cảnh báo, đóng hộp xác nhận, `taiLai`. Mọi lỗi
   * khác hiện trong chính hộp, hộp không tự đóng. `daXoa` chạy sau toast thành công.
   */
  xacNhanXoa(nd: NguoiDung, cb: { readonly daXoa: () => void; readonly taiLai: () => void }): void {
    if (this.dangGui()) return;
    this._dangGui.set(true);
    this._loiHop.set(null);
    this.service
      .xoa(nd.id)
      .pipe(finalize(() => this._dangGui.set(false)))
      .subscribe({
        next: () => {
          this._hienThiXacNhanXoa.set(false);
          this.toast.thanhCong(
            this.translate.instant('nguoiDung.thongBao.xoaThanhCong', { tenDangNhap: nd.userName }),
          );
          cb.daXoa();
        },
        error: (err: unknown) => {
          if (this.laXungDot(err)) {
            this._hienThiXacNhanXoa.set(false);
            this.canhBaoXungDot(cb.taiLai);
            return;
          }
          this.xoaKhongCon =
            err instanceof ApiFailureError && err.body?.error.code === 'CORE.USER.NOT_FOUND';
          this.xuLyLoi(err, null);
        },
      });
  }

  private laXungDot(err: unknown): boolean {
    return err instanceof ApiFailureError && err.body?.error.code === 'CORE.CONCURRENCY.CONFLICT';
  }

  /**
   * Khoá, mở khoá gặp 409: không có chỗ cho banner `warning` trong hộp — toast CẢNH BÁO, cùng câu, rồi tải lại.
   */
  private canhBaoXungDot(xong: () => void): void {
    this.toast.canhBao(this.translate.instant('loi.CORE.CONCURRENCY.CONFLICT'));
    xong();
  }

  private cauLoi(err: unknown): string | null {
    return dichLoiBatKy(this.translate, err);
  }

  // ---- Lỗi dùng chung cho các hộp thoại ghi ----
  xuLyLoi(err: unknown, hop: LoaiHopChiTiet): void {
    if (!(err instanceof ApiFailureError)) {
      this._loiHop.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    if (err.body?.error.code === 'CORE.CONCURRENCY.CONFLICT') {
      this._xungDot.set(true);
      return;
    }
    // Mọi mã còn lại, KHÔNG lọc theo danh sách mã (fe-ui-conventions.md §6.2).
    this._loiHop.set(this.cauKhuLoiChung(err, hop));
  }

  /**
   * fe-ui-conventions.md §6.2 — hộp có form: `fieldErrors` xuống ô, mã chưa hiện ở ô nào lên banner;
   * hộp Sửa thêm mã trùng email xuống ô Email (`MA_GOC_VAO_O_SUA`). Hộp không có form (Gán vai trò —
   * 10-nguoi-dung.md "không gắn vào ô"; xác nhận khoá, `hop` = null): câu của MỌI mã trong
   * `fieldErrors`. Cả hai: mỗi mã một dòng; không mã nào → câu của mã gốc.
   */
  private cauKhuLoiChung(err: ApiFailureError, hop: LoaiHopChiTiet): string | null {
    switch (hop) {
      case 'sua':
        return applyFormFailure(this.formSua, err, this.translate, MA_GOC_VAO_O_SUA);
      case 'dat-lai':
        return applyFormFailure(this.formDatLai, err, this.translate);
      default:
        return fieldErrorsText(this.translate, err);
    }
  }
}
