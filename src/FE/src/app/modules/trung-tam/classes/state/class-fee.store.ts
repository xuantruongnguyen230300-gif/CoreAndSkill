import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import type { ClassEffectiveFee, ClassFee } from '../models/class.model';
import { ClassFeesService } from '../services/class-fees.service';
import type { ClassLoadError } from './class-detail.store';
import { monthKey, yearOptions } from './class-fee-lookup';

/**
 * Học phí của một lớp ở trang chi tiết (Screens/41, phần *Học phí*): danh sách các mức đã đặt và khối tra cứu theo tháng.
 * Mức hiệu lực của một tháng do MÁY CHỦ tính (LH-BR-05, `GET …/fees/effective`) — FE không tự suy từ danh sách, để luật kế
 * thừa chỉ có một nơi. Đổi Tháng, Năm là tra lại; lượt cũ bị bỏ khi lượt mới tới. Hộp "Đặt mức học phí" ở
 * `ClassFeeDialogStore`; xong thì gọi `reload()`. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ClassFeeStore {
  private readonly service = inject(ClassFeesService);
  private readonly translate = inject(TranslateService);

  private readonly _fees = signal<readonly ClassFee[]>([]);
  /** Các mức đã đặt, theo thứ tự thời gian. */
  readonly fees = this._fees.asReadonly();
  private readonly _listLoading = signal(false);
  private readonly _effective = signal<ClassEffectiveFee | null>(null);
  /** Kết quả tra cứu gần nhất; `amount` `null` là "chưa có mức học phí" (LH-AC-02.5). `null` là chưa tra lần nào. */
  readonly effective = this._effective.asReadonly();
  private readonly _lookupLoading = signal(false);
  /** Đang tra tháng khác — khối kết quả mờ đi, giữ kết quả cũ. */
  readonly lookupLoading = this._lookupLoading.asReadonly();
  readonly loading = computed(() => this._listLoading() || this._lookupLoading());
  private readonly _loadError = signal<ClassLoadError | null>(null);
  readonly loadError = this._loadError.asReadonly();

  private readonly _month = signal(new Date().getMonth() + 1);
  private readonly _year = signal(new Date().getFullYear());
  /** Tháng (1–12) và năm đang tra cứu — mặc định tháng hiện tại. */
  readonly month = this._month.asReadonly();
  readonly year = this._year.asReadonly();
  private readonly _startDate = signal('');
  /** Các năm chọn được — từ năm bắt đầu của lớp tới năm hiện tại cộng một. */
  readonly years = computed(() => yearOptions(this._startDate(), new Date().getFullYear()));
  /** Tháng đang tra cứu dạng `yyyy-MM-01`. */
  readonly selectedMonth = computed(() => monthKey(this._year(), this._month()));
  /** Mức đặt cho tháng khác tháng của kết quả — hiện dòng "Kế thừa từ mức đặt cho tháng …". */
  readonly inherited = computed(() => {
    const e = this._effective();
    return e !== null && e.from !== null && e.from !== e.month;
  });

  private classId = '';
  private lookupTick = 0;

  /** Mở trang: nhớ lớp và ngày bắt đầu (cho danh sách năm), tải các mức và tra tháng mặc định. */
  init(classId: string, startDate: string): void {
    this.classId = classId;
    this._startDate.set(startDate);
    const years = this.years();
    if (!years.includes(this._year())) this._year.set(years[0]);
    this.reload();
  }

  setMonth(month: number): void {
    this._month.set(month);
    this.lookup();
  }

  setYear(year: number): void {
    this._year.set(year);
    this.lookup();
  }

  /** Tải lại danh sách mức và tra cứu lại tháng đang chọn — sau khi đặt mức mới, hay nút Thử lại. Giữ kết quả cũ trong lúc tải. */
  reload(): void {
    this._loadError.set(null);
    this._listLoading.set(true);
    this.service
      .list(this.classId)
      .pipe(finalize(() => this._listLoading.set(false)))
      .subscribe({
        next: (fees) => this._fees.set(fees),
        error: (err: unknown) => this.fail(err),
      });
    this.lookup();
  }

  /** Tra mức hiệu lực của tháng đang chọn. Lượt tới sau thay lượt trước: kết quả của lượt cũ về muộn bị bỏ. */
  private lookup(): void {
    const tick = ++this.lookupTick;
    this._lookupLoading.set(true);
    this.service.effective(this.classId, this.selectedMonth()).subscribe({
      next: (result) => {
        if (tick !== this.lookupTick) return;
        this._effective.set(result);
        this._lookupLoading.set(false);
      },
      error: (err: unknown) => {
        if (tick !== this.lookupTick) return;
        this._lookupLoading.set(false);
        this.fail(err);
      },
    });
  }

  private fail(err: unknown): void {
    this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
  }
}
