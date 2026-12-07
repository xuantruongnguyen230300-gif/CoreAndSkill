import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { QuestionSetDto } from '../models/question-set.dto';
import { mapQuestionSet, toOutline, toQuestionSetPayload } from './question-sets.mapper';
import { QuestionSetsService } from './question-sets.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: QuestionSetDto = {
  id: 's1',
  code: 'BCH-01',
  name: 'Đánh giá vườn rau',
  controlType: 'INSPECTION',
  passThreshold: 70,
  scoringMethod: 'BY_LEVEL',
  note: null,
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  groupCount: 1,
  questionCount: 2,
  isLocked: null,
  createdAt: '2026-11-28T03:00:00+00:00',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: '5',
  groups: [
    {
      questionGroupId: 'g1',
      code: 'NCH-01',
      name: 'Vệ sinh vườn',
      groupIsActive: true,
      weight: null,
      items: [
        {
          questionId: 'q1',
          questionCode: 'Q-001',
          questionContent: 'Có nhật ký không?',
          questionType: 'SINGLE_CHOICE',
          scorable: true,
          questionIsActive: true,
          level: 'PRIMARY',
        },
        {
          questionId: 'q2',
          questionCode: 'Q-002',
          questionContent: 'Nhận xét',
          questionType: 'FREE_TEXT',
          scorable: false,
          questionIsActive: true,
          level: null,
        },
      ],
    },
  ],
};

describe('question-sets mapper — card question-sets.md §0, §1', () => {
  it('map loại kiểm soát, cách tính, mức độ (mặc định Thứ yếu) và ngưỡng đạt thành chữ', () => {
    const set = mapQuestionSet(DTO);
    expect(set).toMatchObject({
      controlType: 'inspection',
      scoringMethod: 'byLevel',
      passThreshold: 70,
      passThresholdText: '70%',
      questionCount: 2,
      locked: null,
    });
    expect(set.groups[0].items.map((i) => i.level)).toEqual(['primary', 'secondary']);
    expect(set.groups[0].items[1].type).toBe('freeText');
  });

  it('cây trải phẳng: nhóm "1.", câu "1.1", "1.2"', () => {
    const rows = toOutline(mapQuestionSet(DTO).groups);
    expect(rows.map((r) => r.text)).toEqual([
      '1. Vệ sinh vườn (NCH-01)',
      '1.1 Q-001 — Có nhật ký không?',
      '1.2 Q-002 — Nhận xét',
    ]);
    expect(rows.map((r) => r.type)).toEqual([null, 'single', 'freeText']);
  });

  it('payload: trọng số chỉ khi tính theo nhóm; mức độ luôn gửi; ghi chú trống thành null', () => {
    const base = {
      code: ' BCH-9 ',
      name: ' Bộ ',
      controlType: 'audit' as const,
      passThreshold: 80,
      note: '  ',
      isActive: true,
      groups: [
        { groupId: 'g1', weight: 60, items: [{ questionId: 'q1', level: 'primary' as const }] },
      ],
    };
    const byLevel = toQuestionSetPayload({ ...base, scoringMethod: 'byLevel' });
    expect(byLevel).toMatchObject({
      code: 'BCH-9',
      name: 'Bộ',
      controlType: 'INTERNAL_AUDIT',
      scoringMethod: 'BY_LEVEL',
      note: null,
    });
    expect(byLevel.groups[0]).toStrictEqual({
      questionGroupId: 'g1',
      weight: null,
      items: [{ questionId: 'q1', level: 'PRIMARY' }],
    });
    expect(toQuestionSetPayload({ ...base, scoringMethod: 'byGroup', version: '3' })).toMatchObject(
      {
        groups: [{ weight: 60 }],
        version: '3',
      },
    );
  });
});

describe('QuestionSetsService', () => {
  let service: QuestionSetsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(QuestionSetsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() lọc theo loại kiểm soát; get() map cây; suggestCode() trả mã', () => {
    service.list({ page: 1, pageSize: 20, filters: { controlType: 'SURVEY' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/question-sets');
    expect(req.request.params.get('controlType')).toBe('SURVEY');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));

    let one: unknown;
    service.get('s1').subscribe((r) => (one = r));
    http.expectOne('/nong-nghiep/question-sets/s1').flush(ok(DTO));
    expect((one as { groups: unknown[] }).groups).toHaveLength(1);

    let code = '';
    service.suggestCode().subscribe((c) => (code = c));
    http.expectOne('/nong-nghiep/question-sets/suggest-code').flush(ok({ code: 'BCH-0001' }));
    expect(code).toBe('BCH-0001');
  });

  it('groupOptions() đọc hết các trang của group-options rồi map', () => {
    let kq: unknown;
    service.groupOptions().subscribe((r) => (kq = r));
    http
      .expectOne(
        (r) => r.url === '/nong-nghiep/question-sets/group-options' && r.params.get('page') === '1',
      )
      .flush(
        ok({
          items: [{ id: 'g1', code: 'A', name: 'Nhóm A', description: null }],
          page: 1,
          pageSize: 100,
          totalCount: 101,
        }),
      );
    http
      .expectOne(
        (r) => r.url === '/nong-nghiep/question-sets/group-options' && r.params.get('page') === '2',
      )
      .flush(
        ok({
          items: [{ id: 'g2', code: 'B', name: 'Nhóm B', description: 'x' }],
          page: 2,
          pageSize: 100,
          totalCount: 101,
        }),
      );
    expect((kq as { id: string }[]).map((g) => g.id)).toEqual(['g1', 'g2']);
  });

  it('questionOptions() đánh dấu câu chấm được: thang điểm, hay loại chọn có đáp án đúng', () => {
    let kq: unknown;
    service.questionOptions().subscribe((r) => (kq = r));
    const base = {
      content: 'c',
      scoringGuide: null,
      options: [],
      isActive: true,
      isLocked: null,
      createdAt: null,
      createdBy: null,
      updatedAt: null,
      updatedBy: null,
      version: '1',
    };
    http
      .expectOne((r) => r.url === '/nong-nghiep/question-sets/question-options')
      .flush(
        ok({
          items: [
            { ...base, id: '1', code: 'a', type: 'SCALE', hasCorrectAnswer: false },
            { ...base, id: '2', code: 'b', type: 'SINGLE_CHOICE', hasCorrectAnswer: true },
            { ...base, id: '3', code: 'c', type: 'MULTI_CHOICE', hasCorrectAnswer: false },
            { ...base, id: '4', code: 'd', type: 'FREE_TEXT', hasCorrectAnswer: false },
          ],
          page: 1,
          pageSize: 100,
          totalCount: 4,
        }),
      );
    expect((kq as { scorable: boolean }[]).map((q) => q.scorable)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});
