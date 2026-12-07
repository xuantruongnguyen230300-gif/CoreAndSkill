import { signal, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { Assessment } from '../models/control-assessment.model';
import { ControlAssessmentsService } from '../services/control-assessments.service';
import { AssessmentFormStore } from './assessment-form.store';

const assessment = (over: Partial<Assessment> = {}): Assessment =>
  ({
    id: 'a1',
    controlPlanId: 'p1',
    controlPlanName: 'Kế hoạch',
    controlPlanStatus: 'pending',
    householdId: 'h1',
    householdCode: 'NH-1',
    householdName: 'Hộ A',
    groupName: null,
    plannedDate: null,
    status: 'notStarted',
    scorePercent: null,
    passed: null,
    completedAt: null,
    planCode: 'KS-1',
    scoringMethod: 'none',
    passThreshold: 70,
    note: '',
    isAssessor: true,
    groups: [
      {
        groupId: 'g1',
        name: 'Nhóm',
        weight: null,
        questions: [
          q('q1', 'single', [
            { text: 'Có', isCorrect: null },
            { text: 'Không', isCorrect: null },
          ]),
          q('q2', 'multiple', [
            { text: 'A', isCorrect: null },
            { text: 'B', isCorrect: null },
          ]),
          q('q3', 'scale', []),
          q('q4', 'freeText', []),
        ],
      },
    ],
    groupScores: [],
    ...over,
  }) as Assessment;

function q(id: string, type: string, options: { text: string; isCorrect: null }[]): unknown {
  return {
    questionId: id,
    code: id,
    content: `Câu ${id}`,
    type,
    scoringGuide: null,
    level: 'secondary',
    scorable: type !== 'freeText',
    options,
    notApplicable: false,
    selected: [],
    text: '',
    number: null,
    correct: null,
  };
}

function apiError(
  fieldErrors: Record<string, { code: string; messageParams: null }[]>,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: 'CORE.VALIDATION.FAILED',
      type: 'V',
      message: 'x',
      messageParams: null,
      fieldErrors,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 400);
}

describe('AssessmentFormStore — phiếu đánh giá (spec màn 76, DG-*)', () => {
  let store: AssessmentFormStore;
  let service: {
    get: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    saveDraft: ReturnType<typeof vi.fn>;
    complete: ReturnType<typeof vi.fn>;
  };
  let permissions: string[];

  const configure = (): void => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        AssessmentFormStore,
        { provide: ControlAssessmentsService, useValue: service },
        {
          provide: AuthService,
          useValue: { coQuyen: (k: string) => permissions.includes(k), nguoiDung: signal(null) },
        },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(AssessmentFormStore);
  };

  beforeEach(() => {
    permissions = ['nong-nghiep.control-assessments.perform'];
    service = {
      get: vi.fn(() => of(assessment())),
      start: vi.fn(() => of(undefined)),
      saveDraft: vi.fn(() => of(undefined)),
      complete: vi.fn(() => of(undefined)),
    };
    configure();
  });

  it('người phụ trách có quyền Thực hiện mở phiếu Chưa làm: gửi lệnh start rồi đọc lại và vẽ biểu mẫu', () => {
    service.get
      .mockReturnValueOnce(of(assessment()))
      .mockReturnValueOnce(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    expect(service.start).toHaveBeenCalledWith('a1');
    expect(service.get).toHaveBeenCalledTimes(2);
    expect(store.assessment()?.status).toBe('inProgress');
    expect(store.readonly()).toBe(false);
    expect(store.total()).toBe(4);
  });

  it('người chỉ xem (không là người phụ trách, hay thiếu quyền, hay kế hoạch Hủy): chỉ đọc, KHÔNG gọi start', () => {
    service.get.mockReturnValue(of(assessment({ isAssessor: false })));
    store.init('a1');
    expect(service.start).not.toHaveBeenCalled();
    expect(store.readonly()).toBe(true);
    expect(store.assessment()?.status).toBe('notStarted');

    TestBed.resetTestingModule();
    permissions = [];
    service.get.mockReturnValue(of(assessment()));
    configure();
    store.init('a1');
    expect(service.start).not.toHaveBeenCalled();

    TestBed.resetTestingModule();
    permissions = ['nong-nghiep.control-assessments.perform'];
    service.get.mockReturnValue(of(assessment({ controlPlanStatus: 'cancelled' })));
    configure();
    store.init('a1');
    expect(service.start).not.toHaveBeenCalled();
    expect(store.planCancelled()).toBe(true);
  });

  it('start hỏng: KHÔNG vẽ biểu mẫu (startFailed), phiếu giữ Chưa làm; thử lại chạy lại lệnh', () => {
    service.start.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.init('a1');
    expect(store.startFailed()).toBe(true);
    expect(store.loading()).toBe(false);
    expect(store.assessment()?.status).toBe('notStarted');
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.retryStart();
    expect(store.startFailed()).toBe(false);
    expect(store.assessment()?.status).toBe('inProgress');
  });

  it('câu chưa trả lời không có đáp án mặc định; tiến độ đếm đúng khi chọn, tick, thang, chữ, Không áp dụng', () => {
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    expect(store.answered()).toBe(0);
    store.group('q1')!.controls.selected.setValue([1]);
    store.group('q2')!.controls.selected.setValue([0, 1]);
    store.group('q3')!.controls.number.setValue(8);
    expect(store.answered()).toBe(3);
    store.group('q4')!.controls.text.setValue('  ');
    expect(store.answered()).toBe(3);
    store.group('q4')!.controls.notApplicable.setValue(true);
    expect(store.answered()).toBe(4);
  });

  it('Hoàn thành thiếu câu: không cho hỏi xác nhận, liệt kê đúng các câu thiếu theo số "1.n"', () => {
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    store.group('q1')!.controls.selected.setValue([0]);
    expect(store.checkComplete()).toBe(false);
    expect(store.missing().map((m) => m.number)).toEqual(['1.2', '1.3', '1.4']);
    expect(store.isMissing('q2')).toBe(true);
    expect(store.isMissing('q1')).toBe(false);
    expect(store.focusTick()).toBe(1);
  });

  it('đủ câu thì checkComplete() đúng; hoàn thành gửi toàn bộ câu trả lời kèm ghi chú', () => {
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    store.group('q1')!.controls.selected.setValue([0]);
    store.group('q2')!.controls.selected.setValue([1]);
    store.group('q3')!.controls.number.setValue(10);
    store.group('q4')!.controls.text.setValue('Ổn');
    store.form.controls.note.setValue('Vườn sạch');
    expect(store.checkComplete()).toBe(true);
    store.completeRequest().subscribe();
    const [id, payload] = service.complete.mock.calls[0] as [
      string,
      { note: string; answers: unknown[] },
    ];
    expect(id).toBe('a1');
    expect(payload.note).toBe('Vườn sạch');
    expect(payload.answers).toHaveLength(4);
  });

  it('lưu nháp không đòi đủ câu; giữ trang, ghi giờ lưu, form về pristine; câu chưa trả lời không gửi', () => {
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    store.group('q1')!.controls.selected.setValue([1]);
    store.form.markAsDirty();
    store.saveDraft();
    expect(service.saveDraft).toHaveBeenCalledOnce();
    const payload = service.saveDraft.mock.calls[0][1] as { answers: { questionId: string }[] };
    expect(payload.answers.map((a) => a.questionId)).toEqual(['q1']);
    expect(store.savedAt()).not.toBeNull();
    expect(store.form.dirty).toBe(false);
  });

  it('phiếu hoàn thành hay chỉ đọc: lưu nháp và kiểm hoàn thành bị bỏ qua', () => {
    service.get.mockReturnValue(of(assessment({ status: 'completed' })));
    store.init('a1');
    expect(store.readonly()).toBe(true);
    store.saveDraft();
    expect(service.saveDraft).not.toHaveBeenCalled();
    expect(store.checkComplete()).toBe(false);
  });

  it('máy chủ báo ANSWER_REQUIRED cho từng câu (Answers[<id>]): vào danh sách câu thiếu, không báo lỗi chung', () => {
    service.get.mockReturnValue(of(assessment({ status: 'inProgress' })));
    store.init('a1');
    const handled = store.handleFailure(
      apiError({
        'Answers[q2]': [
          { code: 'NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED', messageParams: null },
        ],
        'Answers[q4]': [
          { code: 'NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED', messageParams: null },
        ],
      }),
    );
    expect(handled).toBe(true);
    expect(store.missing().map((m) => m.number)).toEqual(['1.2', '1.4']);
    expect(store.handleFailure(new Error('x'))).toBe(false);
  });

  it('phiếu không còn (404): notFound; lỗi khác: failed', () => {
    service.get.mockReturnValueOnce(
      throwError(() => {
        const body: ApiFailure = {
          success: false,
          data: null,
          error: {
            code: 'NONGNGHIEP.CONTROL_ASSESSMENT.NOT_FOUND',
            type: 'N',
            message: 'x',
            messageParams: null,
            fieldErrors: null,
          },
          traceId: 't',
        };
        return new ApiFailureError(body, 404);
      }),
    );
    store.init('a1');
    expect(store.notFound()).toBe(true);
    service.get.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load();
    expect(store.failed()).toBe(true);
    expect(store.notFound()).toBe(false);
  });
});
