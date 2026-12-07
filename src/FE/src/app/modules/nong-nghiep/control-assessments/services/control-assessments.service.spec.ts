import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { AssessmentDto } from '../models/control-assessment.dto';
import { visibleGroupScores } from '../models/control-assessment.model';
import { mapAssessment, toAssessmentPayload } from './control-assessments.mapper';
import { ControlAssessmentsService } from './control-assessments.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: AssessmentDto = {
  id: 'a1',
  controlPlanId: 'p1',
  controlPlanCode: 'KS-1',
  controlPlanName: 'Kế hoạch',
  controlPlanStatus: 'IN_PROGRESS',
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Hộ A',
  productionGroupName: 'Nhóm 1',
  plannedDate: null,
  status: 'IN_PROGRESS',
  scorePercent: null,
  passed: null,
  startedAt: null,
  completedAt: null,
  scoringMethod: 'BY_LEVEL',
  passThreshold: 70,
  note: null,
  isAssessor: true,
  groups: [
    {
      groupId: 'g1',
      groupName: 'Vệ sinh vườn',
      weight: null,
      questions: [
        {
          questionId: 'q1',
          code: 'Q1',
          content: 'Có nhật ký?',
          type: 'SINGLE_CHOICE',
          scoringGuide: null,
          level: 'PRIMARY',
          isScorable: true,
          options: [
            { text: 'Có', isCorrect: null },
            { text: 'Không', isCorrect: null },
          ],
          isNotApplicable: false,
          selectedOptions: [0],
          answerText: null,
          answerNumber: null,
          isCorrect: null,
          credit: null,
        },
      ],
    },
  ],
  groupScores: [],
};

describe('control-assessments mapper — card control-assessments.md §2', () => {
  it('map trạng thái, cách tính, mức độ và câu trả lời đã lưu (chỉ số từ 0)', () => {
    const a = mapAssessment(DTO);
    expect(a).toMatchObject({
      status: 'inProgress',
      controlPlanStatus: 'inProgress',
      scoringMethod: 'byLevel',
      isAssessor: true,
      note: '',
    });
    expect(a.groups[0].questions[0]).toMatchObject({
      type: 'single',
      level: 'primary',
      selected: [0],
      correct: null,
    });
    expect(a.groups[0].questions[0].options.every((o) => o.isCorrect === null)).toBe(true);
    expect(a.groupScores).toEqual([]);
  });

  it('isScorable → scorable: câu không chấm được (văn bản tự do) mang false', () => {
    const free = {
      ...DTO.groups[0].questions[0],
      questionId: 'q2',
      type: 'FREE_TEXT',
      isScorable: false,
      options: [],
    };
    const a = mapAssessment({
      ...DTO,
      groups: [{ ...DTO.groups[0], questions: [DTO.groups[0].questions[0], free] }],
    });
    expect(a.groups[0].questions.map((x) => x.scorable)).toEqual([true, false]);
  });

  it('bảng Điểm theo nhóm chỉ có khi bộ tính theo nhóm (spec màn 76): BY_LEVEL/NONE → không dòng nào', () => {
    const groupScores = [
      { groupId: 'g1', groupName: 'Vệ sinh vườn', scorePercent: 75, weight: null },
    ];
    for (const scoringMethod of ['BY_LEVEL', 'NONE']) {
      expect(
        visibleGroupScores(
          mapAssessment({ ...DTO, status: 'COMPLETED', scoringMethod, groupScores }),
        ),
      ).toEqual([]);
    }
    const byGroup = mapAssessment({
      ...DTO,
      status: 'COMPLETED',
      scoringMethod: 'BY_GROUP',
      groupScores: [{ ...groupScores[0], weight: 60 }],
    });
    expect(visibleGroupScores(byGroup)).toHaveLength(1);
  });

  it('groupScores: giữ thứ tự, tên nhóm, tỷ lệ null và trọng số null', () => {
    const a = mapAssessment({
      ...DTO,
      status: 'COMPLETED',
      groupScores: [
        { groupId: 'g1', groupName: 'Vệ sinh vườn', scorePercent: 75, weight: 60 },
        { groupId: 'g2', groupName: 'Phân bón', scorePercent: null, weight: null },
      ],
    });
    expect(a.groupScores).toEqual([
      { groupId: 'g1', name: 'Vệ sinh vườn', scorePercent: 75, weight: 60 },
      { groupId: 'g2', name: 'Phân bón', scorePercent: null, weight: null },
    ]);
  });

  it('payload: Không áp dụng bỏ mọi giá trị khác; câu chưa trả lời không có dòng; kiểu nào chỉ gửi trường của kiểu đó', () => {
    const p = toAssessmentPayload(' Vườn sạch ', [
      {
        questionId: 'a',
        type: 'single',
        notApplicable: false,
        selected: [1],
        text: '',
        number: null,
      },
      {
        questionId: 'b',
        type: 'multiple',
        notApplicable: true,
        selected: [0, 1],
        text: '',
        number: null,
      },
      { questionId: 'c', type: 'scale', notApplicable: false, selected: [], text: '', number: 8 },
      {
        questionId: 'd',
        type: 'freeText',
        notApplicable: false,
        selected: [],
        text: ' ghi chú ',
        number: null,
      },
      {
        questionId: 'e',
        type: 'single',
        notApplicable: false,
        selected: [],
        text: '',
        number: null,
      },
    ]);
    expect(p.note).toBe('Vườn sạch');
    expect(p.answers).toStrictEqual([
      { questionId: 'a', notApplicable: false, selectedOptions: [1], text: null, number: null },
      { questionId: 'b', notApplicable: true, selectedOptions: null, text: null, number: null },
      { questionId: 'c', notApplicable: false, selectedOptions: null, text: null, number: 8 },
      {
        questionId: 'd',
        notApplicable: false,
        selectedOptions: null,
        text: 'ghi chú',
        number: null,
      },
    ]);
  });
});

describe('ControlAssessmentsService', () => {
  let service: ControlAssessmentsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ControlAssessmentsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listByPlan() lọc theo controlPlanId; get() KHÔNG ghi (GET thuần)', () => {
    service.listByPlan('p1', { page: 1, pageSize: 20 }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/control-assessments');
    expect(req.request.params.get('controlPlanId')).toBe('p1');
    expect(req.request.method).toBe('GET');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));

    service.get('a1').subscribe();
    const one = http.expectOne('/nong-nghiep/control-assessments/a1');
    expect(one.request.method).toBe('GET');
    one.flush(ok(DTO));
  });

  it('summary() gửi controlPlanId và đọc ba thẻ', () => {
    let kq: unknown;
    service.summary('p1').subscribe((r) => (kq = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/control-assessments/summary');
    expect(req.request.params.get('controlPlanId')).toBe('p1');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        total: 5,
        notStarted: 1,
        inProgress: 1,
        completed: 3,
        passed: 2,
        failed: 1,
        averageScore: 70,
      }),
    );
    expect(kq).toStrictEqual({ total: 5, completed: 3, passed: 2, failed: 1 });
  });

  it('start() là POST không thân; saveDraft() là PUT; complete() là POST — cả ba mang cờ MAN_TU_HIEN_LOI', () => {
    service.start('a1').subscribe();
    const start = http.expectOne({
      method: 'POST',
      url: '/nong-nghiep/control-assessments/a1/start',
    });
    expect(start.request.body).toBeNull();
    expect(start.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    start.flush(ok(null));

    const payload = { note: null, answers: [] };
    service.saveDraft('a1', payload).subscribe();
    const save = http.expectOne({ method: 'PUT', url: '/nong-nghiep/control-assessments/a1' });
    expect(save.request.body).toStrictEqual(payload);
    save.flush(ok(null));

    service.complete('a1', payload).subscribe();
    const done = http.expectOne({
      method: 'POST',
      url: '/nong-nghiep/control-assessments/a1/complete',
    });
    expect(done.request.body).toStrictEqual(payload);
    done.flush(ok(null));
  });
});
