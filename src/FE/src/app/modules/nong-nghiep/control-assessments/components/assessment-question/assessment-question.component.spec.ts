import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';

import type { AssessmentQuestion } from '../../models/control-assessment.model';
import type { AnswerGroup } from '../../state/assessment-form.store';
import { AssessmentQuestionComponent } from './assessment-question.component';

const NA_KEY = 'nongNghiep.controlAssessments.form.notApplicable';

const question = (over: Partial<AssessmentQuestion>): AssessmentQuestion => ({
  questionId: 'q1',
  code: 'Q1',
  content: 'Có nhật ký?',
  type: 'single',
  scoringGuide: null,
  level: 'secondary',
  scorable: true,
  options: [
    { text: 'Có', isCorrect: null },
    { text: 'Không', isCorrect: null },
  ],
  notApplicable: false,
  selected: [],
  text: '',
  number: null,
  correct: null,
  ...over,
});

const answerGroup = (): AnswerGroup =>
  new FormGroup({
    notApplicable: new FormControl(false, { nonNullable: true }),
    selected: new FormControl<number[]>([], { nonNullable: true }),
    text: new FormControl('', { nonNullable: true }),
    number: new FormControl<number | null>(null),
  });

function render(q: AssessmentQuestion): HTMLElement {
  TestBed.configureTestingModule({
    imports: [AssessmentQuestionComponent],
    providers: [provideZonelessChangeDetection(), provideTranslateService()],
  });
  const fixture = TestBed.createComponent(AssessmentQuestionComponent);
  fixture.componentRef.setInput('question', q);
  fixture.componentRef.setInput('number', '1.1');
  fixture.componentRef.setInput('group', answerGroup());
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AssessmentQuestionComponent — ô Không áp dụng theo isScorable (card control-assessments.md §2)', () => {
  it('câu chấm được: có ô Không áp dụng', () => {
    expect(render(question({ scorable: true })).textContent).toContain(NA_KEY);
  });

  it('câu chọn không bật đáp án đúng (scorable = false): KHÔNG có ô Không áp dụng', () => {
    expect(render(question({ scorable: false })).textContent).not.toContain(NA_KEY);
  });
});
