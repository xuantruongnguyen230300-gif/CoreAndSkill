import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { Question } from '../models/question.model';
import { QuestionsService } from '../services/questions.service';
import { QuestionFormStore } from './question-form.store';

const record = (over: Partial<Question> = {}): Question => ({
  id: 'q1',
  code: 'Q-001',
  name: 'Nội dung',
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '7',
  content: 'Nội dung',
  type: 'single',
  hasCorrectAnswer: true,
  scoringGuide: null,
  options: [
    { text: 'Có', isCorrect: true },
    { text: 'Không', isCorrect: false },
  ],
  locked: false,
  ...over,
});

function apiError(
  fieldErrors: Record<string, { code: string; messageParams: null }[]>,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: 'CORE.VALIDATION.FAILED',
      type: 'Validation',
      message: 'x',
      messageParams: null,
      fieldErrors,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 400);
}

describe('QuestionFormStore — luật đáp án (spec màn 74, CQ-AC-02.*)', () => {
  let store: QuestionFormStore;
  let service: {
    get: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    service = {
      get: vi.fn(() => of(record())),
      create: vi.fn(() => of({ id: 'new' })),
      update: vi.fn(() => of(undefined)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        QuestionFormStore,
        { provide: QuestionsService, useValue: service },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        {
          provide: TranslateService,
          useValue: { instant: (k: string, p?: object) => (p ? `${k}:${JSON.stringify(p)}` : k) },
        },
      ],
    });
    store = TestBed.inject(QuestionFormStore);
  });

  const fill = (code = 'Q-1', content = 'Nội dung câu hỏi'): void => {
    store.form.controls.code.setValue(code);
    store.form.controls.content.setValue(content);
  };
  const row = (i: number) => store.options.at(i).controls;

  it('Thêm: form trống, loại Chọn 1, hai dòng đáp án trống, chưa bật đáp án đúng', () => {
    store.init(null);
    expect(store.kind()).toBe('single');
    expect(store.options.length).toBe(2);
    expect(store.correctOn()).toBe(false);
    expect(store.isEdit()).toBe(false);
  });

  it('thiếu mã hay nội dung thì không hợp lệ; đáp án trống là lỗi dòng', () => {
    store.init(null);
    expect(store.validate()).toBe(false);
    expect(store.errors().code).not.toBeNull();
    expect(store.errors().content).not.toBeNull();
    fill();
    expect(store.validate()).toBe(false);
    expect(store.rowErrors()[0]).not.toBeNull();
  });

  it('dưới 2 đáp án: lỗi optionsMin khi Lưu; trên 10: không thêm được', () => {
    store.init(null);
    fill();
    row(0).text.setValue('A');
    store.removeOption(1);
    expect(store.validate()).toBe(false);
    expect(store.errors().options).toBe('nongNghiep.questions.error.optionsMin');

    for (let i = 0; i < 12; i++) store.addOption();
    expect(store.options.length).toBe(10);
  });

  it('đáp án trùng chữ (không phân biệt hoa thường, hai đầu cắt) bị chặn, báo ở dòng sau', () => {
    store.init(null);
    fill();
    row(0).text.setValue('Có');
    row(1).text.setValue('  có ');
    expect(store.validate()).toBe(false);
    expect(store.errors().options).toBe('nongNghiep.questions.error.optionDuplicate');
    expect(store.rowErrors()[0]).toBeNull();
    expect(store.rowErrors()[1]).toBe('nongNghiep.questions.error.optionDuplicate');
  });

  it('Chọn 1 có bật đáp án đúng cần đúng một đáp án đúng; radio chỉ giữ một dòng đúng', () => {
    store.init(null);
    fill();
    row(0).text.setValue('Có');
    row(1).text.setValue('Không');
    store.form.controls.hasCorrectAnswer.setValue(true);
    expect(store.validate()).toBe(false);
    expect(store.errors().options).toBe('nongNghiep.questions.error.correctOne');

    store.setCorrect(0, true);
    store.setCorrect(1, true);
    expect(row(0).isCorrect.value).toBe(false);
    expect(row(1).isCorrect.value).toBe(true);
    expect(store.validate()).toBe(true);
  });

  it('Chọn nhiều cần ít nhất một đáp án đúng; chuyển sang Chọn 1 giữ đáp án đúng đầu và đọc lên', () => {
    store.init(null);
    store.requestType('multiple');
    fill();
    row(0).text.setValue('A');
    row(1).text.setValue('B');
    store.form.controls.hasCorrectAnswer.setValue(true);
    expect(store.validate()).toBe(false);
    expect(store.errors().options).toBe('nongNghiep.questions.error.correctMin');

    store.setCorrect(0, true);
    store.setCorrect(1, true);
    expect(store.validate()).toBe(true);

    expect(store.requestType('single')).toBe(true);
    expect(row(0).isCorrect.value).toBe(true);
    expect(row(1).isCorrect.value).toBe(false);
    expect(store.announcement()).toBe('nongNghiep.questions.form.keptFirstCorrect');
  });

  it('đổi sang Văn bản tự do khi đã có đáp án: chờ xác nhận, huỷ thì giữ nguyên, đồng ý thì bỏ đáp án', () => {
    store.init(null);
    row(0).text.setValue('A');
    expect(store.requestType('freeText')).toBe(false);
    expect(store.pendingType()).toBe('freeText');
    store.cancelType();
    expect(store.pendingType()).toBeNull();
    expect(store.kind()).toBe('single');
    expect(store.options.length).toBe(2);

    store.requestType('scale');
    store.confirmType();
    expect(store.kind()).toBe('scale');
    expect(store.options.length).toBe(0);
    expect(store.form.controls.hasCorrectAnswer.value).toBe(false);
  });

  it('đổi loại khi chưa gõ đáp án nào thì áp ngay, không hỏi', () => {
    store.init(null);
    expect(store.requestType('freeText')).toBe(true);
    expect(store.pendingType()).toBeNull();
    expect(store.choice()).toBe(false);
    expect(store.validate()).toBe(false); // mã, nội dung còn trống — nhưng không lỗi đáp án
    expect(store.errors().options).toBeNull();
  });

  it('Sửa câu đã khoá: không đổi loại, không thêm hay xoá đáp án; Hướng dẫn chấm vẫn sửa được', () => {
    service.get.mockReturnValue(of(record({ locked: true })));
    store.init('q1');
    expect(store.locked()).toBe(true);
    expect(store.requestType('freeText')).toBe(false);
    expect(store.pendingType()).toBeNull();
    expect(store.kind()).toBe('single');
    store.addOption();
    store.removeOption(0);
    expect(store.options.length).toBe(2);
    store.form.controls.scoringGuide.setValue('Chấm theo mức độ');
    expect(store.form.controls.scoringGuide.valid).toBe(true);
  });

  it('lưu Thêm gửi thân đúng khuôn (loại mã hoá, đáp án cắt); lưu Sửa gửi kèm version', () => {
    store.init(null);
    fill(' Q-9 ', 'Câu hỏi?');
    row(0).text.setValue(' Có ');
    row(1).text.setValue('Không');
    store.form.controls.hasCorrectAnswer.setValue(true);
    store.setCorrect(0, true);
    const done = vi.fn();
    store.save(done);
    expect(service.create).toHaveBeenCalledWith({
      code: 'Q-9',
      content: 'Câu hỏi?',
      type: 'SINGLE_CHOICE',
      hasCorrectAnswer: true,
      scoringGuide: null,
      options: [
        { text: 'Có', isCorrect: true },
        { text: 'Không', isCorrect: false },
      ],
      isActive: true,
    });
    expect(done).toHaveBeenCalledWith({ id: 'new', created: true });

    store.init('q1');
    store.form.controls.content.setValue('Nội dung mới');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(service.update).toHaveBeenCalledWith(
      'q1',
      expect.objectContaining({ content: 'Nội dung mới', version: '7' }),
    );
  });

  it('lỗi máy chủ có chỉ số về đúng ô của dòng đáp án; lỗi luật đáp án về khối đáp án', () => {
    store.init(null);
    fill();
    row(0).text.setValue('A');
    row(1).text.setValue('B');
    service.create.mockReturnValueOnce(
      throwError(() =>
        apiError({
          'Options[1].Text': [
            { code: 'NONGNGHIEP.QUESTION.OPTION_TEXT_REQUIRED', messageParams: null },
          ],
          Options: [{ code: 'NONGNGHIEP.QUESTION.OPTION_DUPLICATE', messageParams: null }],
        }),
      ),
    );
    store.save(vi.fn());
    expect(row(1).text.errors?.['server']).toBeTruthy();
    expect(store.options.errors?.['server']).toBeTruthy();
    expect(store.error()).toBeNull();
  });
});
