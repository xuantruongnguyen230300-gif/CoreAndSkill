import { STUDENT_CLASSES } from '../models/student.model';
import { ageOn } from '../state/student-validators';
import { SEED_REFERENCE_DATE, seedStudents } from './student-seed';

/** Bộ dữ liệu mẫu — business-rules.md §7.2, §7.3: các con số mà ca kiểm của US-01 … US-12 đọc. */
describe('seedStudents — bộ dữ liệu mẫu tất định', () => {
  const students = seedStudents();
  const byCode = new Map(students.map((s) => [s.code, s]));
  const count = (pred: (s: (typeof students)[number]) => boolean): number =>
    students.filter(pred).length;

  it('200 học sinh HS0001 … HS0200, mã và id duy nhất; hai lần sinh ra giống hệt nhau', () => {
    expect(students.length).toBe(200);
    expect(students[0].code).toBe('HS0001');
    expect(students[199].code).toBe('HS0200');
    expect(new Set(students.map((s) => s.id)).size).toBe(200);
    expect(JSON.stringify(seedStudents())).toBe(JSON.stringify(students));
  });

  it('trạng thái 160 / 24 / 16, giới tính 102 Nam / 98 Nữ', () => {
    expect(count((s) => s.status === 'studying')).toBe(160);
    expect(count((s) => s.status === 'left')).toBe(24);
    expect(count((s) => s.status === 'onHold')).toBe(16);
    expect(count((s) => s.gender === 'male')).toBe(102);
    expect(count((s) => s.gender === 'female')).toBe(98);
  });

  it('khối theo khoảng mã; 21 lớp, lớp nào cũng 8–10 học sinh; khối khớp lớp', () => {
    expect(byCode.get('HS0030')?.grade).toBe(6);
    expect(byCode.get('HS0031')?.grade).toBe(7);
    expect(byCode.get('HS0120')?.grade).toBe(9);
    expect(byCode.get('HS0121')?.grade).toBe(10);
    expect(byCode.get('HS0200')?.grade).toBe(12);
    for (const c of STUDENT_CLASSES) {
      const size = count((s) => s.className === c.name);
      expect(size, c.name).toBeGreaterThanOrEqual(8);
      expect(size, c.name).toBeLessThanOrEqual(10);
    }
    for (const s of students) {
      expect(STUDENT_CLASSES.find((c) => c.name === s.className)?.grade).toBe(s.grade);
    }
  });

  it('ngày sinh theo khối, tuổi trong 5–20; ngày nhập học không sớm hơn ngày sinh + 5 năm, không sau ngày mốc', () => {
    for (const s of students) {
      expect(Number(s.birthDate.slice(0, 4)), s.code).toBe(2015 - (s.grade - 6));
      const age = ageOn(s.birthDate, SEED_REFERENCE_DATE);
      expect(age, s.code).toBeGreaterThanOrEqual(5);
      expect(age, s.code).toBeLessThanOrEqual(20);
      expect(
        s.enrollmentDate >= `${Number(s.birthDate.slice(0, 4)) + 5}${s.birthDate.slice(4)}`,
      ).toBe(true);
      expect(s.enrollmentDate <= SEED_REFERENCE_DATE, s.code).toBe(true);
      expect(s.phone).toMatch(/^0\d{9}$/);
    }
    // Đa số nhập học 05/09 năm vào khối 6; ~10% chuyển đến giữa chừng.
    expect(byCode.get('HS0001')?.enrollmentDate).toBe('2026-09-05');
    expect(byCode.get('HS0200')?.enrollmentDate).toBe('2020-09-05');
    expect(count((s) => !s.enrollmentDate.endsWith('-09-05'))).toBe(20);
  });

  it('trường tuỳ chọn: ~30% không email, ~20% không địa chỉ, có ghi chú ~15%', () => {
    expect(count((s) => s.email === null)).toBe(60);
    expect(count((s) => s.address === null)).toBe(40);
    const notes = count((s) => s.note !== null);
    expect(notes).toBeGreaterThanOrEqual(25);
    expect(notes).toBeLessThanOrEqual(35);
  });

  it('học sinh ghim (§7.3)', () => {
    expect(byCode.get('HS0001')).toEqual(
      expect.objectContaining({
        name: 'Nguyễn Văn An',
        gender: 'male',
        birthDate: '2015-03-12',
        className: '6A1',
        status: 'studying',
        address: '12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh',
        consent: true,
      }),
    );
    expect(byCode.get('HS0001')?.email).not.toBeNull();
    const note30 = byCode.get('HS0030')?.note ?? '';
    expect(note30).toContain('\n');
    expect(note30).toContain(',');
    expect(note30).toContain('"');
    expect(byCode.get('HS0031')?.note?.length).toBe(500);
    expect(byCode.get('HS0050')).toEqual(
      expect.objectContaining({ email: null, address: null, note: null }),
    );
    expect(byCode.get('HS0075')?.name).toBe('Trần Thị Mai');
    expect(byCode.get('HS0076')?.name).toBe('Trần Thị Mai');
    expect(byCode.get('HS0075')?.birthDate).not.toBe(byCode.get('HS0076')?.birthDate);
    expect(byCode.get('HS0099')?.name.length).toBeGreaterThan(60);
    expect(byCode.get('HS0120')).toEqual(expect.objectContaining({ grade: 9, status: 'left' }));
    expect(byCode.get('HS0150')?.status).toBe('onHold');
    expect(byCode.get('HS0160')?.name).toBe('Đặng Thị Ánh Tuyết');
  });
});
