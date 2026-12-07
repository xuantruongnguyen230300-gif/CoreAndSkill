import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { TranslateService } from '@ngx-translate/core';

import { QUESTION_IMPORT_FIELDS } from '../models/question-import';
import type { QuestionDto } from '../models/question.dto';
import { mapQuestion, toQuestionPayload } from './questions.mapper';
import { QuestionsService } from './questions.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: QuestionDto = {
  id: 'q1',
  code: 'Q-001',
  content: 'Vườn có nhật ký phun thuốc không?',
  type: 'SINGLE_CHOICE',
  hasCorrectAnswer: true,
  scoringGuide: null,
  options: [
    { text: 'Có', isCorrect: true },
    { text: 'Không', isCorrect: false },
  ],
  isActive: true,
  isLocked: null,
  createdAt: '2026-11-28T03:00:00+00:00',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: '51027',
};

describe('questions mapper — card questions.md §1', () => {
  it('map loại sang khoá chữ thường, nội dung làm name, nguồn luôn enterprise', () => {
    expect(mapQuestion(DTO)).toMatchObject({
      id: 'q1',
      code: 'Q-001',
      name: DTO.content,
      content: DTO.content,
      type: 'single',
      source: 'enterprise',
      status: 'active',
      locked: null,
      version: '51027',
    });
    expect(
      mapQuestion({ ...DTO, type: 'MULTI_CHOICE', isActive: false, isLocked: true }),
    ).toMatchObject({
      type: 'multiple',
      status: 'inactive',
      locked: true,
    });
    expect(mapQuestion({ ...DTO, type: 'FREE_TEXT' }).type).toBe('freeText');
    expect(mapQuestion({ ...DTO, type: 'SCALE' }).type).toBe('scale');
  });

  it('toQuestionPayload: loại chọn giữ đáp án đã cắt khoảng trắng; tắt đáp án đúng thì không đáp án nào đúng', () => {
    const base = {
      code: ' Q-1 ',
      content: ' Nội dung ',
      scoringGuide: '  ',
      isActive: true,
      options: [
        { text: ' Có ', isCorrect: true },
        { text: 'Không', isCorrect: false },
      ],
    };
    expect(toQuestionPayload({ ...base, type: 'single', hasCorrectAnswer: true })).toStrictEqual({
      code: 'Q-1',
      content: 'Nội dung',
      type: 'SINGLE_CHOICE',
      hasCorrectAnswer: true,
      scoringGuide: null,
      options: [
        { text: 'Có', isCorrect: true },
        { text: 'Không', isCorrect: false },
      ],
      isActive: true,
    });
    const tat = toQuestionPayload({ ...base, type: 'multiple', hasCorrectAnswer: false });
    expect(tat.hasCorrectAnswer).toBe(false);
    expect(tat.options.every((o) => !o.isCorrect)).toBe(true);
  });

  it('toQuestionPayload: văn bản tự do và thang điểm bỏ đáp án, tắt cờ đáp án đúng; có version thì gửi kèm', () => {
    const payload = toQuestionPayload({
      code: 'Q',
      content: 'c',
      type: 'scale',
      hasCorrectAnswer: true,
      scoringGuide: 'Chấm theo mức',
      options: [{ text: 'a', isCorrect: true }],
      isActive: false,
      version: '9',
    });
    expect(payload).toMatchObject({
      type: 'SCALE',
      hasCorrectAnswer: false,
      options: [],
      scoringGuide: 'Chấm theo mức',
      version: '9',
    });
  });
});

describe('QUESTION_IMPORT_FIELDS — cột tệp mẫu (CQ-AC-05.1)', () => {
  it('Mã, Nội dung, Loại, Hướng dẫn chấm, Đáp án 1…10, Đáp án đúng; chỉ ba cột đầu bắt buộc', () => {
    const keys = QUESTION_IMPORT_FIELDS.map((f) => f.key);
    expect(keys).toEqual([
      'code',
      'content',
      'type',
      'scoringGuide',
      ...Array.from({ length: 10 }, (_, i) => `option${i + 1}`),
      'correctAnswers',
    ]);
    expect(QUESTION_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'content',
      'type',
    ]);
    const type = QUESTION_IMPORT_FIELDS.find((f) => f.key === 'type');
    expect(type && 'options' in type ? type.options.map((o) => o.code) : []).toEqual([
      'SINGLE_CHOICE',
      'MULTI_CHOICE',
      'FREE_TEXT',
      'SCALE',
    ]);
  });
});

describe('QuestionsService', () => {
  let service: QuestionsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(QuestionsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() lọc theo loại và tìm; get() map cả đáp án và isLocked', () => {
    let page: unknown;
    service
      .list({ page: 1, pageSize: 20, searchText: 'phun', filters: { type: 'SCALE' } })
      .subscribe((r) => (page = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/questions');
    expect(req.request.params.get('type')).toBe('SCALE');
    expect(req.request.params.get('searchText')).toBe('phun');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect((page as { items: { type: string }[] }).items[0].type).toBe('single');

    let one: unknown;
    service.get('q1').subscribe((r) => (one = r));
    http.expectOne('/nong-nghiep/questions/q1').flush(ok({ ...DTO, isLocked: true }));
    expect((one as { locked: boolean; options: unknown[] }).locked).toBe(true);
    expect((one as { options: unknown[] }).options).toHaveLength(2);
  });

  it('create, update, delete, export đi đúng phương thức; nguồn nhập tệp có tên cột của tệp mẫu', () => {
    service.create({ code: 'a' }).subscribe();
    http.expectOne({ method: 'POST', url: '/nong-nghiep/questions' }).flush(ok({ id: 'x' }));
    service.update('q1', { version: '1' }).subscribe();
    http.expectOne({ method: 'PUT', url: '/nong-nghiep/questions/q1' }).flush(ok(null));
    service.delete('q1').subscribe();
    http.expectOne({ method: 'DELETE', url: '/nong-nghiep/questions/q1' }).flush(ok(null));
    service.export({ filters: { type: 'SCALE' }, searchText: 'x' }).subscribe();
    const exp = http.expectOne((r) => r.url === '/nong-nghiep/questions/export');
    expect(exp.request.params.get('format')).toBe('xlsx');
    expect(exp.request.params.get('type')).toBe('SCALE');
    exp.flush(new Blob(['x']));
    const translate = { instant: (k: string) => k } as unknown as TranslateService;
    expect(service.importSource(translate)).not.toBeNull();
  });
});
