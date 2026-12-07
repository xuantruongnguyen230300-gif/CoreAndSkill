import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import type { AssessmentGroupScore } from '../../models/control-assessment.model';
import { AssessmentGroupScoresComponent } from './assessment-group-scores.component';

function render(scores: readonly AssessmentGroupScore[]): HTMLElement {
  TestBed.configureTestingModule({
    imports: [AssessmentGroupScoresComponent],
    providers: [provideZonelessChangeDetection(), provideTranslateService()],
  });
  const fixture = TestBed.createComponent(AssessmentGroupScoresComponent);
  fixture.componentRef.setInput('scores', scores);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const cells = (row: Element): string[] =>
  [...row.querySelectorAll('th, td')].map((c) => (c.textContent ?? '').trim());

describe('AssessmentGroupScoresComponent — bảng Điểm theo nhóm (spec màn 76)', () => {
  it('mỗi nhóm một dòng theo thứ tự; trọng số và tỷ lệ kèm %; null hiện "—"', () => {
    const el = render([
      { groupId: 'g1', name: 'Vệ sinh vườn', scorePercent: 75.5, weight: 60 },
      { groupId: 'g2', name: 'Phân bón', scorePercent: null, weight: 40 },
    ]);
    const rows = el.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect(cells(rows[0])).toEqual(['Vệ sinh vườn', '60%', '75.5%']);
    expect(cells(rows[1])).toEqual(['Phân bón', '40%', '—']);
  });

  it('đủ ba cột tiêu đề và caption theo khoá i18n', () => {
    const el = render([{ groupId: 'g1', name: 'A', scorePercent: 0, weight: 100 }]);
    expect([...el.querySelectorAll('thead th')].map((t) => t.textContent?.trim())).toEqual([
      'nongNghiep.controlAssessments.result.col.group',
      'nongNghiep.controlAssessments.result.col.weight',
      'nongNghiep.controlAssessments.result.col.rate',
    ]);
    expect(el.querySelector('caption')?.textContent?.trim()).toBe(
      'nongNghiep.controlAssessments.result.groupScores',
    );
  });
});
