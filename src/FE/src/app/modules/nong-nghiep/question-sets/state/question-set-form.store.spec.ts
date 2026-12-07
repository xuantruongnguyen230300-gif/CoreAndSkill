import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { GroupOption, QuestionOption, QuestionSet } from '../models/question-set.model';
import { QuestionSetsService } from '../services/question-sets.service';
import { QuestionSetFormStore } from './question-set-form.store';

const group = (id: string): GroupOption => ({
  id,
  code: id.toUpperCase(),
  name: `Nhóm ${id}`,
  description: null,
});
const question = (id: string, scorable = true): QuestionOption => ({
  id,
  code: id.toUpperCase(),
  content: `Câu ${id}`,
  type: 'single',
  scorable,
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

describe('QuestionSetFormStore — cây nhóm → câu và luật cấu trúc (spec màn 75)', () => {
  let store: QuestionSetFormStore;
  let service: {
    get: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    suggestCode: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    service = {
      get: vi.fn(),
      create: vi.fn(() => of({ id: 'new' })),
      update: vi.fn(() => of(undefined)),
      suggestCode: vi.fn(() => of('BCH-0007')),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        QuestionSetFormStore,
        { provide: QuestionSetsService, useValue: service },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        {
          provide: TranslateService,
          useValue: { instant: (k: string, p?: object) => (p ? `${k}:${JSON.stringify(p)}` : k) },
        },
      ],
    });
    store = TestBed.inject(QuestionSetFormStore);
    store.init(null);
  });

  const fillGeneral = (method: 'none' | 'byGroup' | 'byLevel' = 'none'): void => {
    store.form.patchValue({
      code: 'BCH-1',
      name: 'Bộ',
      controlType: 'inspection',
      passThreshold: '70',
      scoringMethod: method,
    });
  };

  it('thêm nhóm theo thứ tự chọn, mỗi nhóm một lần; nhóm mới mở sẵn; câu đã có không thêm lại', () => {
    store.addGroups([group('b'), group('a')]);
    store.addGroups([group('a'), group('c')]);
    expect(store.groups().map((g) => g.groupId)).toEqual(['b', 'a', 'c']);
    expect(store.groups().every((g) => g.expanded)).toBe(true);

    store.addQuestions(0, [question('q1'), question('q2')]);
    store.addQuestions(1, [question('q2'), question('q3')]);
    expect(store.groups()[0].items.map((i) => i.questionId)).toEqual(['q1', 'q2']);
    expect(store.groups()[1].items.map((i) => i.questionId)).toEqual(['q3']);
    expect(store.groups()[0].items[0].level).toBe('secondary');
    expect(store.questionCount()).toBe(3);
    expect(store.form.dirty).toBe(true);
  });

  it('đổi chỗ chỉ với phần tử cùng cha liền kề; nút đầu/cuối không làm gì', () => {
    store.addGroups([group('a'), group('b')]);
    store.addQuestions(0, [question('q1'), question('q2'), question('q3')]);
    store.moveGroup(0, -1);
    expect(store.groups().map((g) => g.groupId)).toEqual(['a', 'b']);
    store.moveGroup(0, 1);
    expect(store.groups().map((g) => g.groupId)).toEqual(['b', 'a']);
    store.moveQuestion(1, 2, 1);
    store.moveQuestion(1, 2, -1);
    expect(store.groups()[1].items.map((i) => i.questionId)).toEqual(['q1', 'q3', 'q2']);
  });

  it('gỡ nhóm rỗng ngay; nhóm có câu chờ xác nhận; gỡ không xoá khỏi ngân hàng (chỉ khỏi cây)', () => {
    store.addGroups([group('a'), group('b')]);
    store.addQuestions(1, [question('q1')]);
    store.requestRemoveGroup(0);
    expect(store.groups().map((g) => g.groupId)).toEqual(['b']);

    store.requestRemoveGroup(0);
    expect(store.pendingRemove()).toBe(0);
    expect(store.groups()).toHaveLength(1);
    store.cancelRemoveGroup();
    expect(store.pendingRemove()).toBeNull();
    store.requestRemoveGroup(0);
    store.confirmRemoveGroup();
    expect(store.groups()).toHaveLength(0);
  });

  it('Lưu: bộ không nhóm, nhóm trống bị chặn kèm chỉ chỗ sai; không gửi gì', () => {
    fillGeneral();
    expect(store.validate()).toBe(false);
    expect(store.issues().map((i) => i.text)).toEqual(['nongNghiep.questionSets.error.noGroup']);

    store.addGroups([group('a')]);
    expect(store.validate()).toBe(false);
    expect(store.issues()[0]).toMatchObject({ group: 0 });
    store.addQuestions(0, [question('q1')]);
    expect(store.validate()).toBe(true);
    expect(store.issues()).toEqual([]);
  });

  it('ngưỡng đạt phải là số nguyên 0–100; ô bắt buộc trống bị chặn', () => {
    fillGeneral();
    store.addGroups([group('a')]);
    store.addQuestions(0, [question('q1')]);
    for (const bad of ['101', '-1', 'abc', '7.5']) {
      store.form.controls.passThreshold.setValue(bad);
      expect(store.validate()).toBe(false);
      expect(store.errors().passThreshold).toBe('nongNghiep.questionSets.error.threshold');
    }
    store.form.controls.passThreshold.setValue('0');
    expect(store.validate()).toBe(true);
    store.form.controls.name.setValue('');
    expect(store.validate()).toBe(false);
    expect(store.errors().name).not.toBeNull();
  });

  it('tính theo nhóm: tổng trọng số phải bằng 100; dòng tổng cập nhật', () => {
    fillGeneral('byGroup');
    store.addGroups([group('a'), group('b')]);
    store.addQuestions(0, [question('q1')]);
    store.addQuestions(1, [question('q2')]);
    store.setWeight(0, '60');
    store.setWeight(1, '30');
    expect(store.weightTotal()).toBe(90);
    expect(store.validate()).toBe(false);
    expect(store.issues().map((i) => i.text)).toContain('nongNghiep.questionSets.error.weightSum');
    store.setWeight(1, '40');
    expect(store.weightTotal()).toBe(100);
    expect(store.validate()).toBe(true);
  });

  it('lưu Thêm gửi cây đúng khuôn: trọng số null khi không tính theo nhóm, mức độ vẫn gửi', () => {
    fillGeneral('byLevel');
    store.addGroups([group('a')]);
    store.addQuestions(0, [question('q1'), question('q2')]);
    store.setLevel(0, 0, 'primary');
    store.setWeight(0, '50');
    const done = vi.fn();
    store.save(done);
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        scoringMethod: 'BY_LEVEL',
        passThreshold: 70,
        groups: [
          {
            questionGroupId: 'a',
            weight: null,
            items: [
              { questionId: 'q1', level: 'PRIMARY' },
              { questionId: 'q2', level: 'SECONDARY' },
            ],
          },
        ],
      }),
    );
    expect(done).toHaveBeenCalledWith({ id: 'new', created: true });
  });

  it('Sửa bộ đã khoá: cây chỉ đọc (không thêm, gỡ, đổi chỗ, đổi mức độ); Tên vẫn sửa được', () => {
    const record = {
      id: 's1',
      code: 'BCH-1',
      name: 'Bộ',
      status: 'active',
      version: '4',
      controlType: 'inspection',
      passThreshold: 70,
      scoringMethod: 'byLevel',
      note: null,
      locked: true,
      groups: [
        {
          groupId: 'a',
          code: 'A',
          name: 'Nhóm a',
          weight: null,
          items: [
            {
              questionId: 'q1',
              code: 'Q1',
              content: 'c',
              type: 'single',
              scorable: true,
              level: 'secondary',
            },
          ],
        },
      ],
    } as unknown as QuestionSet;
    service.get.mockReturnValue(of(record));
    store.init('s1');
    expect(store.locked()).toBe(true);
    expect(store.groups()[0].expanded).toBe(true);
    store.addGroups([group('b')]);
    store.addQuestions(0, [question('q9')]);
    store.setLevel(0, 0, 'primary');
    store.requestRemoveGroup(0);
    store.moveGroup(0, 1);
    expect(store.groups()).toHaveLength(1);
    expect(store.groups()[0].items).toHaveLength(1);
    expect(store.groups()[0].items[0].level).toBe('secondary');
    expect(store.pendingRemove()).toBeNull();
    store.form.controls.name.setValue('Tên mới');
    expect(store.form.controls.name.valid).toBe(true);
  });

  it('mở trang Sửa: chỉ nhóm đầu mở', () => {
    const mk = (id: string): unknown => ({
      groupId: id,
      code: id,
      name: id,
      weight: null,
      items: [],
    });
    service.get.mockReturnValue(
      of({
        id: 's1',
        code: 'B',
        name: 'B',
        status: 'active',
        version: '1',
        controlType: 'survey',
        passThreshold: 50,
        scoringMethod: 'none',
        note: null,
        locked: false,
        groups: [mk('a'), mk('b')],
      }),
    );
    store.init('s1');
    expect(store.groups().map((g) => g.expanded)).toEqual([true, false]);
  });

  it('"Đặt mã tự động" điền ô Mã; lỗi thì toast, ô giữ nguyên', () => {
    store.suggestCode();
    expect(store.form.controls.code.value).toBe('BCH-0007');
    service.suggestCode.mockReturnValueOnce(throwError(() => new Error('x')));
    store.form.controls.code.setValue('GIỮ');
    store.suggestCode();
    expect(store.form.controls.code.value).toBe('GIỮ');
  });

  it('lỗi cấu trúc có chỉ số của máy chủ vào hộp cấu trúc, ô thường vào đúng ô', () => {
    fillGeneral();
    store.addGroups([group('a')]);
    store.addQuestions(0, [question('q1')]);
    service.create.mockReturnValueOnce(
      throwError(() =>
        apiError({
          Code: [{ code: 'NONGNGHIEP.CATALOG.CODE_TAKEN', messageParams: null }],
          'Groups[0].Items[0].QuestionId': [
            { code: 'NONGNGHIEP.QUESTION_SET.INACTIVE_REFERENCE', messageParams: null },
          ],
          Groups: [{ code: 'NONGNGHIEP.QUESTION_SET.WEIGHT_SUM', messageParams: null }],
        }),
      ),
    );
    store.save(vi.fn());
    expect(store.serverIssues()).toHaveLength(2);
    expect(store.form.controls.code.errors?.['server']).toBeTruthy();
    // Sửa cây thì lỗi cũ của máy chủ không còn đúng.
    store.moveGroup(0, 1);
    store.addGroups([group('b')]);
    expect(store.serverIssues()).toEqual([]);
  });
});
