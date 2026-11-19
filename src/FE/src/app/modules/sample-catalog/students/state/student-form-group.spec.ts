import { STUDENT_FIELDS } from '../models/student-fields';
import { buildStudentForm } from './student-form-group';

describe('buildStudentForm — FormGroup dựng từ khai báo trường', () => {
  // Mỗi ca một form mới: `sequence.shuffle` của Vitest xáo thứ tự ca, ca đổi giá trị ô không được làm hỏng ca khác.
  let form: ReturnType<typeof buildStudentForm>;

  beforeEach(() => {
    form = buildStudentForm(STUDENT_FIELDS);
  });

  it('mỗi trường một control cùng khoá, thêm công tắc `studying`; không có Khối', () => {
    expect(Object.keys(form.controls).sort()).toEqual(
      [...STUDENT_FIELDS.map((f) => f.key), 'studying'].sort(),
    );
  });

  it('giá trị đầu: ô chữ rỗng, ô chọn chưa chọn, công tắc bật, ô đồng ý chưa tích, ngày nhập học là hôm nay (AC-08.1)', () => {
    const v = form.getRawValue();
    expect(v.code).toBe('');
    expect(v.gender).toBeNull();
    expect(v.className).toBeNull();
    expect(v.studying).toBe(true);
    expect(v.consent).toBe(false);
    expect(v.enrollmentDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(form.controls.status.disabled).toBe(true);
  });

  it('bắt buộc theo khai báo, cộng Ngày nhập học (có mặc định nên bắt buộc trên form); ô tuỳ chọn để trống không lỗi (AC-08.4)', () => {
    form.controls.enrollmentDate.setValue(null);
    form.updateValueAndValidity();
    const invalid = Object.entries(form.controls)
      .filter(([, c]) => c.invalid)
      .map(([k]) => k)
      .sort();
    expect(invalid).toEqual(
      ['birthDate', 'className', 'code', 'enrollmentDate', 'gender', 'name', 'phone'].sort(),
    );
  });
});
