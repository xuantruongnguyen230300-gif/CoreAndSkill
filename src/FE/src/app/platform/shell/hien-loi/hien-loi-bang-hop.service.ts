import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { BenHienLoi, LoiCanHien } from '../../../core/hien-loi/ben-hien-loi';
import { DialogService } from '../../../shared/components/dialog-host/dialog.service';

/** `id` của nút hành động kèm lỗi trong hộp (`DialogNotifyAction.id`). */
const HANH_DONG = 'hanh-dong';

/** Khoá gộp (ADR-0142 quyết định 5): mã lỗi; lỗi không mã thì câu. */
function khoaGop(loi: LoiCanHien): string {
  return loi.ma !== null ? `ma:${loi.ma}` : `cau:${loi.cau}`;
}

/**
 * Bản hiện thực cổng `BEN_HIEN_LOI` của `core/` (ADR-0142 quyết định 1, 3, 5): mỗi lỗi một hộp thông báo lỗi —
 * Fiori `MessageBox.error`, `DialogService.notify` tone `danger`, tiêu đề `chung.thongBao.loi` (tin mức `canh-bao`:
 * `MessageBox.warning`, tone `warning`, tiêu đề `chung.thongBao.canhBao`); câu giữ nguyên chữ;
 * `traceId` vào vùng chi tiết kèm nhãn `chung.thongBao.maTheoDoi`; hành động kèm lỗi thành nút nhấn mạnh trước nút
 * Đóng. Mỗi lúc nhiều nhất MỘT hộp: lỗi tới khi hộp đang mở thì xếp hàng, mở khi hộp trước đóng; lỗi trùng khoá gộp
 * với hộp đang mở hay đang chờ thì bỏ. `app.config.ts` cấp nó cho `BEN_HIEN_LOI`.
 */
@Injectable({ providedIn: 'root' })
export class HienLoiBangHopService implements BenHienLoi {
  private readonly dialogs = inject(DialogService);
  private readonly translate = inject(TranslateService);

  private dangMo: LoiCanHien | null = null;
  private readonly hangCho: LoiCanHien[] = [];

  hien(loi: LoiCanHien): void {
    const khoa = khoaGop(loi);
    const trung = (l: LoiCanHien): boolean => khoaGop(l) === khoa;
    if ((this.dangMo !== null && trung(this.dangMo)) || this.hangCho.some(trung)) return;
    if (this.dangMo !== null) {
      this.hangCho.push(loi);
      return;
    }
    this.mo(loi);
  }

  private mo(loi: LoiCanHien): void {
    this.dangMo = loi;
    const canhBao = loi.muc === 'canh-bao';
    this.dialogs
      .notify({
        title: this.translate.instant(canhBao ? 'chung.thongBao.canhBao' : 'chung.thongBao.loi'),
        message: loi.cau,
        tone: canhBao ? 'warning' : 'danger',
        details:
          loi.traceId === null
            ? undefined
            : this.translate.instant('chung.thongBao.maTheoDoi', { traceId: loi.traceId }),
        actions: loi.hanhDong ? [{ id: HANH_DONG, label: loi.hanhDong.nhan }] : [],
      })
      .subscribe((ketQua) => {
        this.dangMo = null;
        if (ketQua === HANH_DONG) loi.hanhDong?.chay();
        const tiep = this.hangCho.shift();
        if (tiep) this.mo(tiep);
      });
  }
}
