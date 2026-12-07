import { LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import type { HouseholdAssessment } from '../../models/household-assessment.model';
import { HouseholdAssessmentsService } from '../../services/household-assessments.service';
import { HouseholdAssessmentsComponent } from './household-assessments.component';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      nongNghiep: {
        households: {
          detail: {
            assessmentsEmpty: 'Nông hộ chưa được đánh giá lần nào.',
            assessments: {
              caption: 'Các lần đánh giá',
              loadFailed: 'Không tải được các lần đánh giá.',
              col: {
                plan: 'Kế hoạch',
                date: 'Ngày hoàn thành',
                score: 'Điểm (%)',
                result: 'Kết quả',
              },
              result: { passed: 'Đạt', failed: 'Không đạt' },
            },
          },
        },
      },
      chung: { thuLai: 'Thử lại' },
    });
  }
}

const A = (n: number, passed: boolean | null, score: number | null): HouseholdAssessment => ({
  id: `a${n}`,
  controlPlanId: `cp${n}`,
  controlPlanName: `Kế hoạch ${n}`,
  completedAt: '2026-11-25T03:12:00+00:00',
  scorePercent: score,
  passed,
});

const trang = (items: readonly HouseholdAssessment[], totalCount = items.length) => ({
  items,
  page: 1,
  pageSize: 20,
  totalCount,
});

describe('HouseholdAssessmentsComponent — section "Các lần đánh giá" (Screens/50, DG-AC-03.2)', () => {
  let fixture: ComponentFixture<HouseholdAssessmentsComponent>;
  const list = vi.fn();

  async function dung(): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCALE_ID, useValue: 'vi' },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
        { provide: HouseholdAssessmentsService, useValue: { list } },
      ],
    });
    fixture = TestBed.createComponent(HouseholdAssessmentsComponent);
    fixture.componentRef.setInput('householdId', 'h1');
    await ve();
  }

  const ve = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  };
  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(() => list.mockReset());

  it('nạp trang đầu của đúng hộ, hai mươi dòng một trang', async () => {
    list.mockReturnValue(of(trang([A(1, true, 82.5)])));
    await dung();
    expect(list).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledWith('h1', 1, 20);
  });

  it('mỗi dòng: kế hoạch là liên kết sang phiếu chỉ đọc, điểm, kết quả là nhãn chữ Đạt / Không đạt', async () => {
    list.mockReturnValue(of(trang([A(1, true, 82.5), A(2, false, 40)])));
    await dung();
    const links = Array.from(root().querySelectorAll<HTMLAnchorElement>('a[href]'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/nong-nghiep/control-plans/cp1/assessments/a1',
      '/nong-nghiep/control-plans/cp2/assessments/a2',
    ]);
    expect(links[0].textContent).toContain('Kế hoạch 1');
    const tags = Array.from(root().querySelectorAll('core-tag')).map((t) => t.textContent!.trim());
    expect(tags).toEqual(['Đạt', 'Không đạt']);
    expect(root().textContent).toContain('82,5');
  });

  it('chỉ đọc: không nút hành động nào (DG-AC-03.3: không có hành động khắc phục)', async () => {
    list.mockReturnValue(of(trang([A(1, false, 40)])));
    await dung();
    expect(root().querySelector('tbody button, [role="row"] button')).toBeNull();
  });

  it('chưa được đánh giá lần nào: câu rỗng, không nút', async () => {
    list.mockReturnValue(of(trang([])));
    await dung();
    expect(root().textContent).toContain('Nông hộ chưa được đánh giá lần nào.');
    expect(root().querySelector('core-empty-state button')).toBeNull();
  });

  it('lỗi tải: câu lỗi riêng khối kèm "Thử lại"; bấm thì tải lại đúng trang đang xem và hiện dòng', async () => {
    list.mockReturnValueOnce(throwError(() => new Error('mạng')));
    list.mockReturnValue(of(trang([A(1, true, 82.5)])));
    await dung();
    expect(root().textContent).toContain('Không tải được các lần đánh giá.');

    root().querySelector<HTMLButtonElement>('core-empty-state button')!.click();
    await ve();

    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith('h1', 1, 20);
    expect(root().textContent).toContain('Kế hoạch 1');
  });
});
