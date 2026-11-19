import { FormControl, FormGroup, type ValidatorFn } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import {
  ADDRESS_MAX,
  FIELD_NAME_KEY,
  NOTE_MAX,
  ageOn,
  birthDateRange,
  codeFormat,
  emailFormat,
  enrollmentDateRange,
  maxLength,
  nameFormat,
  phoneFormat,
  requiredChoice,
  requiredText,
  studentErrorText,
} from './student-validators';

/** Hôm nay của các ca AC-08.10 … 08.12. */
const TODAY = (): string => '2026-11-17';

const errorOf = (validator: ValidatorFn, value: unknown): string | null => {
  const errors = validator(new FormControl(value));
  return errors ? Object.keys(errors)[0] : null;
};

describe('student-validators — luật kiểm form học sinh (business-rules.md §5)', () => {
  it('bắt buộc: chỉ khoảng trắng coi như trống — nhập, chọn (TB-08, AC-08.4, 08.9)', () => {
    const code = requiredText(FIELD_NAME_KEY.code);
    expect(code(new FormControl('   '))).toEqual({
      studentRequired: {
        messageKey: 'sampleCatalog.students.validation.required.enter',
        fieldKey: FIELD_NAME_KEY.code,
      },
    });
    expect(code(new FormControl('HS0001'))).toBeNull();
    const gender = requiredChoice(FIELD_NAME_KEY.gender);
    expect(errorOf(gender, null)).toBe('studentRequired');
    expect(gender(new FormControl(null))?.['studentRequired']).toEqual(
      expect.objectContaining({ messageKey: 'sampleCatalog.students.validation.required.choose' }),
    );
    expect(errorOf(gender, 'male')).toBeNull();
  });

  it('mã: HS + 4 chữ số sau khi cắt khoảng trắng và đổi chữ hoa (BR-02, AC-08.6, 08.7)', () => {
    for (const bad of ['HS12', 'ABC0001', 'HS00001', 'HS 0201'])
      expect(errorOf(codeFormat, bad), bad).toBe('studentFormat');
    for (const ok of ['HS0201', ' hs0201 ', '']) expect(errorOf(codeFormat, ok), ok).toBeNull();
  });

  it('họ tên: chữ cái, khoảng trắng, dấu nháy, gạch, chấm; tối đa 100 sau khi gộp khoảng trắng (BR-03, AC-08.9)', () => {
    for (const bad of ['Lê Văn 3', 'Lê@Tám', 'a'.repeat(101)])
      expect(errorOf(nameFormat, bad), bad).toBe('studentFormat');
    for (const ok of ["Trần O'Hara-Nguyễn", 'a'.repeat(100), '  Lê   Văn  Tám ', 'Ng. Văn A']) {
      expect(errorOf(nameFormat, ok), ok).toBeNull();
    }
  });

  it('số điện thoại: 10 chữ số bắt đầu bằng 0 (BR-09, AC-08.14)', () => {
    for (const bad of ['090123456', '1901234567', '090 123 4567', '09012345ab']) {
      expect(errorOf(phoneFormat, bad), bad).toBe('studentFormat');
    }
    expect(errorOf(phoneFormat, '0901234567')).toBeNull();
  });

  it('email: tuỳ chọn; có thì đúng dạng, tối đa 100 (BR-10, AC-08.13)', () => {
    for (const bad of ['abc', 'a@b', 'a b@c.com', '@c.com', `${'a'.repeat(96)}@b.vn`]) {
      expect(errorOf(emailFormat, bad), bad).toBe('studentFormat');
    }
    for (const ok of ['a@b.vn', '', 'an.hs0001@hocsinh.example'])
      expect(errorOf(emailFormat, ok), ok).toBeNull();
  });

  it('ngày sinh: tuổi 5–20 tính đến hôm nay, không ở tương lai (BR-04, AC-08.10, 08.11)', () => {
    const v = birthDateRange(TODAY);
    expect(ageOn('2021-11-17', '2026-11-17')).toBe(5);
    expect(ageOn('2021-11-18', '2026-11-17')).toBe(4);
    for (const ok of ['2021-11-17', '2005-11-18', null])
      expect(errorOf(v, ok), String(ok)).toBeNull();
    for (const bad of ['2021-11-18', '2005-11-17', '2030-01-01'])
      expect(errorOf(v, bad), bad).toBe('studentRange');
  });

  it('ngày nhập học: không tương lai, không sớm hơn ngày sinh + 5 năm (BR-11, AC-08.12)', () => {
    const group = new FormGroup({
      birthDate: new FormControl<string | null>('2013-06-10'),
      enrollmentDate: new FormControl<string | null>(null, enrollmentDateRange(TODAY)),
    });
    const check = (value: string): string | null => {
      group.controls.enrollmentDate.setValue(value);
      return group.controls.enrollmentDate.errors ? 'studentRange' : null;
    };
    expect(check('2018-06-09')).toBe('studentRange');
    expect(check('2030-01-01')).toBe('studentRange');
    expect(check('2018-06-10')).toBeNull();
    expect(check('2026-11-17')).toBeNull();
  });

  it('trần độ dài địa chỉ 200 (TB-23), ghi chú 500 (TB-13) — đúng trần thì hợp lệ (AC-08.16, 08.17)', () => {
    expect(errorOf(maxLength(ADDRESS_MAX, 'address'), 'a'.repeat(200))).toBeNull();
    expect(errorOf(maxLength(ADDRESS_MAX, 'address'), 'a'.repeat(201))).toBe('studentMaxLength');
    expect(errorOf(maxLength(NOTE_MAX, 'note'), 'x\n'.repeat(250))).toBeNull();
    expect(errorOf(maxLength(NOTE_MAX, 'note'), 'a'.repeat(501))).toBe('studentMaxLength');
  });
});

describe('studentErrorText — câu dưới ô', () => {
  const translate = {
    instant: (key: string, params?: Record<string, string>) =>
      params?.['field'] ? `${key}(${params['field']})` : key,
  } as unknown as TranslateService;

  it('chưa chạm và chưa gửi: không hiện; đã gửi: câu nghiệp vụ kèm tên trường đã dịch', () => {
    const c = new FormControl('', requiredText(FIELD_NAME_KEY.code));
    expect(studentErrorText(c, false, translate)).toBeNull();
    expect(studentErrorText(c, true, translate)).toBe(
      'sampleCatalog.students.validation.required.enter(sampleCatalog.students.form.fieldName.code)',
    );
  });

  it('lỗi từ service đứng trước lỗi client (fe-ui-conventions.md §6.5); lỗi đọc ngày dùng câu của DatePicker', () => {
    const c = new FormControl('HS0001', codeFormat);
    c.setErrors({ server: ['Mã học sinh HS0001 đã tồn tại.'] });
    expect(studentErrorText(c, true, translate)).toBe('Mã học sinh HS0001 đã tồn tại.');
    const d = new FormControl('x');
    d.setErrors({ coreDateParse: { text: 'Ngày không hợp lệ.' } });
    expect(studentErrorText(d, true, translate)).toBe('Ngày không hợp lệ.');
  });
});
