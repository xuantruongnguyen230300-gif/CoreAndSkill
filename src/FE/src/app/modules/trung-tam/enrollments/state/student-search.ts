import { signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject, catchError, map, of, switchMap } from 'rxjs';

import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { displayDate } from '../../../../shared/pipes/format/format-date';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import type { EnrollmentOption } from '../models/enrollment-form.model';
import type { StudentOption } from '../models/enrollment.model';

/** Một lần tìm, hoặc lệnh đặt lại — cùng một dòng để `switchMap` huỷ request đang bay. */
type Request = string | 'reset';
interface Outcome {
  readonly items: readonly StudentOption[];
  readonly error: string | null;
}

/**
 * Hạ tầng tìm học sinh cho ô `core-combobox` `searchMode="server"` — dùng ở hai nơi (hộp Ghi danh và panel lọc), mỗi nơi
 * một thể hiện nên không phải `@Injectable()` cấp ở `providers` (cùng lý do với `TraCuuVaiTroStore`: một trang cần hai
 * ô tìm độc lập). `Subject` + `switchMap` HUỶ THẬT request cũ (fe-api-client.md §6.1); `catchError` nằm TRONG
 * `switchMap` để một lỗi mạng không làm `Subject` complete. `source` do nơi dùng chọn: hộp Ghi danh tìm học sinh Đang học (`student-options`), panel lọc tìm mọi học sinh. Mục có mô tả là ngày sinh và lớp phổ thông, để phân biệt
 * học sinh trùng họ tên.
 */
export class StudentSearch {
  private readonly _options = signal<readonly EnrollmentOption[]>([]);
  readonly options = this._options.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu lỗi của lần tìm gần nhất cho khối lỗi cạnh ô, `null` khi tìm được. */
  readonly error = this._error.asReadonly();

  private readonly request$ = new Subject<Request>();
  private lastText = '';
  /** Nhãn của mọi học sinh đã thấy — server thay `options` mỗi lần tìm, nên câu toast sau khi lưu đọc tên ở đây. */
  private readonly known = new Map<string, string>();

  constructor(
    private readonly source: (searchText: string) => Observable<readonly StudentOption[]>,
    private readonly translate: TranslateService,
    private readonly format: FormatDefaults,
  ) {
    this.request$
      .pipe(
        switchMap((req): Observable<Outcome | null> => {
          if (req === 'reset') return of(null);
          this._loading.set(true);
          this._error.set(null);
          return this.source(req).pipe(
            map((items): Outcome => ({ items, error: null })),
            catchError((err: unknown) =>
              of<Outcome>({
                items: [],
                error:
                  dichLoiBatKy(this.translate, err) ??
                  (this.translate.instant('trungTam.enrollments.form.searchFailed') as string),
              }),
            ),
          );
        }),
      )
      .subscribe((outcome) => {
        this._loading.set(false);
        if (outcome === null) {
          this._error.set(null);
          this._options.set([]);
          return;
        }
        if (outcome.error !== null) {
          this._error.set(outcome.error);
          return;
        }
        for (const s of outcome.items) this.known.set(s.id, s.fullName);
        this._options.set(outcome.items.map((s) => this.toOption(s)));
      });
  }

  /** Gõ chữ vào ô: tìm trên máy chủ (không phân biệt hoa thường, dấu). */
  search(text: string): void {
    this.lastText = text;
    this.request$.next(text);
  }

  /** "Thử lại" của khối lỗi: tìm lại đúng chữ lần trước. */
  retry(): void {
    this.request$.next(this.lastText);
  }

  /** Mở lại hộp: xoá danh sách, lỗi, trạng thái chờ của lần trước và HUỶ request đang bay. */
  reset(): void {
    this.lastText = '';
    this.request$.next('reset');
  }

  /** Đặt sẵn một mục (học sinh của ghi danh đang sửa) để ô hiện chữ thay vì mã khi chưa tìm gì. */
  seed(option: EnrollmentOption): void {
    this.known.set(option.key, option.label);
    this._options.set([option]);
  }

  /** Họ tên của học sinh đã thấy trong ô (kể cả mục đã seed); `''` khi chưa thấy. */
  labelOf(id: string | null): string {
    return (id !== null && this.known.get(id)) || '';
  }

  private toOption(s: StudentOption): EnrollmentOption {
    const description = [s.birthDate ? displayDate(s.birthDate, this.format) : null, s.schoolClass]
      .filter((p): p is string => p !== null && p !== '')
      .join(' · ');
    return { key: s.id, label: s.fullName, ...(description ? { description } : {}) };
  }
}
