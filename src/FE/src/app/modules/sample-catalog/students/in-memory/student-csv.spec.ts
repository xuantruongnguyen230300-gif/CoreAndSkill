import type { Student } from '../models/student.model';
import {
  csvCell,
  csvDate,
  csvSafe,
  studentsCsv,
  studentsFileName,
  studentsTable,
} from './student-csv';

const HS0001: Student = {
  id: 'st-0001',
  code: 'HS0001',
  name: 'Nguyễn Văn An',
  birthDate: '2015-03-12',
  gender: 'male',
  className: '6A1',
  grade: 6,
  status: 'studying',
  phone: '0912345678',
  email: null,
  address: '12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh',
  enrollmentDate: '2026-09-05',
  consent: true,
  note: 'Dòng một, "nháy kép"\nDòng hai',
};

/** Dịch giả: trả lại đoạn cuối của khoá — đủ để thấy khoá nào được dùng. */
const t = (key: string): string => `«${key.split('.').at(-1)}»`;

describe('student-csv — bảng xuất và tệp CSV (BR-24, AC-12.5)', () => {
  it('ngày dd/MM/yyyy không qua múi giờ; ô có dấu phẩy, nháy kép, xuống dòng bọc nháy kép', () => {
    expect(csvDate('2015-03-12')).toBe('12/03/2015');
    expect(csvCell('thường')).toBe('thường');
    expect(csvCell('a, b')).toBe('"a, b"');
    expect(csvCell('nói "có"')).toBe('"nói ""có"""');
    expect(csvCell('hai\ndòng')).toBe('"hai\ndòng"');
  });

  it('bảng xuất: tiêu đề là nhãn của mười hai trường khai báo theo thứ tự, có Lớp, KHÔNG có Khối (AC-12.16)', () => {
    const [header, row] = studentsTable([HS0001], t);
    expect(header).toEqual([
      '«code»',
      '«name»',
      '«birthDate»',
      '«gender»',
      '«class»',
      '«status»',
      '«phone»',
      '«email»',
      '«address»',
      '«enrollmentDate»',
      '«consent»',
      '«note»',
    ]);
    expect(row).toEqual([
      'HS0001',
      'Nguyễn Văn An',
      '12/03/2015',
      '«male»',
      '6A1',
      '«studying»',
      '0912345678',
      '',
      '12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh',
      '05/09/2026',
      '«consentYes»',
      'Dòng một, "nháy kép"\nDòng hai',
    ]);
  });

  it('CSV: BOM, CRLF, ô trống thành ô rỗng, ô nhiều dòng nằm trọn một ô', () => {
    const csv = studentsCsv([HS0001], t);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const [, row, end] = csv.slice(1).split('\r\n');
    expect(row).toContain(
      '0912345678,,"12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh",05/09/2026,«consentYes»,',
    );
    expect(end).toBe('');
  });

  it('CSV vô hiệu ô công thức: thêm MỘT dấu nháy đơn trước giá trị bắt đầu bằng = + - @ tab CR; ký tự giữa chuỗi không tính (BR-24, AC-12.13, 12.14)', () => {
    for (const v of ['=1+1', '+1+1', '-1+1', '@SUM(1,1)', '\tx', '\rx']) {
      expect(csvSafe(v), v).toBe(`'${v}`);
    }
    for (const v of ['a=1+1', '1-1', '12 Nguyễn Trãi, Quận 1', '']) expect(csvSafe(v), v).toBe(v);
    const csv = studentsCsv([{ ...HS0001, address: '=1+1' }], t);
    expect(csv).toContain(",'=1+1,");
  });

  it('tên tệp hoc-sinh-<yyyyMMdd> kèm đuôi của định dạng đã chọn (BR-24, AC-12.10)', () => {
    expect(studentsFileName('2026-11-17', 'csv')).toBe('hoc-sinh-20261117.csv');
    expect(studentsFileName('2026-11-17', 'xlsx')).toBe('hoc-sinh-20261117.xlsx');
    expect(studentsFileName('2026-11-17', 'xls')).toBe('hoc-sinh-20261117.xls');
  });
});
