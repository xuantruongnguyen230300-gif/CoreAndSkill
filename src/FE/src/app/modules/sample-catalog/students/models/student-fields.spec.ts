import { STUDENT_FIELDS, FIELD_LABEL_KEY } from './student-fields';

/** Khai báo trường — spec màn 30, bảng *Khai báo trường*; business-rules.md §7.4. */
describe('STUDENT_FIELDS — khai báo trường của học sinh', () => {
  it('đúng mười hai trường theo thứ tự §7.4, không có Khối', () => {
    expect(STUDENT_FIELDS.map((f) => f.key)).toEqual([
      'code',
      'name',
      'birthDate',
      'gender',
      'className',
      'status',
      'phone',
      'email',
      'address',
      'enrollmentDate',
      'consent',
      'note',
    ]);
  });

  it('cột bắt buộc: sáu cột; cột có giá trị mặc định (Trạng thái, Ngày nhập học, Đồng ý) là tuỳ chọn trong tệp', () => {
    expect(STUDENT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'code',
      'name',
      'birthDate',
      'gender',
      'className',
      'phone',
    ]);
  });

  it('`choice`, `boolean` mang mã và khoá nhãn từng mã; ba trạng thái, hai giới tính, có/không', () => {
    const optionsOf = (key: string): string[] =>
      STUDENT_FIELDS.flatMap((f) =>
        f.key === key && 'options' in f ? f.options.map((o) => o.code) : [],
      );
    expect(optionsOf('gender')).toEqual(['male', 'female']);
    expect(optionsOf('status')).toEqual(['studying', 'left', 'onHold']);
    expect(optionsOf('consent')).toEqual(['true', 'false']);
  });

  it('nhãn của form lấy từ chính khai báo; Khối chỉ để xem', () => {
    for (const f of STUDENT_FIELDS) expect(FIELD_LABEL_KEY[f.key], f.key).toBe(f.labelKey);
    expect(FIELD_LABEL_KEY.grade).toBe('sampleCatalog.students.form.field.grade');
  });
});
