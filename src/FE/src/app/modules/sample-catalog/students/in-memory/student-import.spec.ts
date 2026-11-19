import { STUDENT_FIELDS } from '../models/student-fields';
import { studentsCsv, studentsTable } from './student-csv';
import {
  IMPORT_ERROR,
  IMPORT_LIMITS,
  TEMPLATE_FILE_NAME,
  buildErrorFile,
  buildTemplateFile,
  checkLimits,
  checkStudentFile,
  errorFileName,
  errorRowsTable,
  isFileError,
  mapColumns,
  parseImportDate,
  templateTable,
  type CheckedFile,
  type ImportContext,
} from './student-import';
import { seedStudents } from './student-seed';
import { readTable, writeWorkbook } from './student-spreadsheet';

const LABELS: Record<string, string> = {
  'sampleCatalog.students.form.field.code': 'Mã học sinh',
  'sampleCatalog.students.form.field.name': 'Họ tên',
  'sampleCatalog.students.form.field.birthDate': 'Ngày sinh',
  'sampleCatalog.students.form.field.gender': 'Giới tính',
  'sampleCatalog.students.form.field.class': 'Lớp',
  'sampleCatalog.students.form.field.status': 'Trạng thái',
  'sampleCatalog.students.form.field.phone': 'Số điện thoại',
  'sampleCatalog.students.form.field.email': 'Email',
  'sampleCatalog.students.form.field.address': 'Địa chỉ',
  'sampleCatalog.students.form.field.enrollmentDate': 'Ngày nhập học',
  'sampleCatalog.students.form.field.consent': 'Đồng ý nhận thông báo',
  'sampleCatalog.students.form.field.note': 'Ghi chú',
  'sampleCatalog.students.gender.male': 'Nam',
  'sampleCatalog.students.gender.female': 'Nữ',
  'sampleCatalog.students.status.studying': 'Đang học',
  'sampleCatalog.students.status.left': 'Đã nghỉ',
  'sampleCatalog.students.status.onHold': 'Bảo lưu',
  'sampleCatalog.students.detail.consentYes': 'Có',
  'sampleCatalog.students.detail.consentNo': 'Không',
};
const t = (key: string): string => LABELS[key] ?? key;

const STUDENTS = seedStudents();
const by = (code: string) => STUDENTS.find((s) => s.code === code) ?? STUDENTS[0];
const CTX: ImportContext = {
  existingCodes: new Set(),
  today: '2026-11-17',
  translate: t,
  silentHeaders: ['Lỗi'],
};

const HEADER = 'Mã học sinh,Họ tên,Ngày sinh,Giới tính,Lớp,Số điện thoại';
const csvFile = (...lines: string[]): File =>
  new File([[HEADER, ...lines].join('\r\n')], 'hoc-sinh.csv');
const checked = async (file: File, ctx = CTX): Promise<CheckedFile> => {
  const r = await checkStudentFile(file, ctx);
  if (isFileError(r)) throw new Error(`lỗi cả tệp: ${r.code}`);
  return r;
};

describe('student-import — đọc và kiểm tệp nhập (US-14, BR-28 … BR-34)', () => {
  it('khớp tiêu đề bằng nhãn hay khoá, không phân biệt hoa/thường, sau khi cắt khoảng trắng; thứ tự tự do (AC-14.6, 14.6a)', () => {
    const m = mapColumns(['  HỌ TÊN ', 'code', 'Ngày sinh'], STUDENT_FIELDS, t);
    expect([...m.byField.entries()]).toEqual([
      ['name', 0],
      ['code', 1],
      ['birthDate', 2],
    ]);
    expect(m.ignored).toEqual([]);
  });

  it('cột lạ vào ignored đúng chữ trong tệp; thiếu cột bắt buộc, cột lặp (một khoá một nhãn) là lỗi cả tệp (AC-14.7 … 14.9)', async () => {
    const m = mapColumns(['Mã học sinh', 'Khối', 'Email', 'email'], STUDENT_FIELDS, t);
    expect(m.ignored).toEqual(['Khối']);
    expect(m.duplicated).toEqual(['email']);
    expect(m.missing).toEqual(['name', 'birthDate', 'gender', 'className', 'phone']);
    const r = await checkStudentFile(new File(['Mã học sinh,Họ tên\nHS1,A\n'], 'm.csv'), CTX);
    expect(isFileError(r) && r.code).toBe(IMPORT_ERROR.columnsMismatch);
    expect(isFileError(r) && r.messageParams?.['MissingColumns']).toBe(
      'birthDate,gender,className,phone',
    );
  });

  it('ngày nhận yyyy-MM-dd và dd/MM/yyyy có thật; khuôn khác hay ngày không có thật là lỗi (AC-14.14a, 14.14b)', () => {
    expect(parseImportDate('2013-06-10')).toBe('2013-06-10');
    expect(parseImportDate('10/06/2013')).toBe('2013-06-10');
    for (const bad of ['10-06-2013', '31/02/2013', 'mười tháng sáu', '1/6/2013']) {
      expect(parseImportDate(bad), bad).toBeNull();
    }
  });

  it('giới hạn: quá 20 MB, quá 50.000 dòng (BR-28, AC-14.1a, 14.1b); đúng ngưỡng thì qua (AC-14.1c)', () => {
    expect(checkLimits(IMPORT_LIMITS.maxFileBytes + 1)?.code).toBe(IMPORT_ERROR.tooLarge);
    expect(checkLimits(IMPORT_LIMITS.maxFileBytes)).toBeNull();
    expect(checkLimits(0, IMPORT_LIMITS.maxRows + 1)).toEqual({
      code: IMPORT_ERROR.tooManyRows,
      messageParams: { RowCount: '50001', MaxRows: '50000' },
    });
    expect(checkLimits(0, IMPORT_LIMITS.maxRows)).toBeNull();
  });

  it('dòng hợp lệ: chuẩn hoá, ô tuỳ chọn trống nhận mặc định — Đang học, Không, ngày nhập học hôm nay (AC-14.10, 14.46)', async () => {
    const r = await checked(csvFile(' hs0210 ,Lê   Văn  Tám,17/11/2021,nữ,7a1,0901234567'));
    expect(r.totalRows).toBe(1);
    expect(r.failed).toEqual([]);
    expect(r.valid[0].input).toEqual({
      code: 'hs0210',
      name: 'Lê   Văn  Tám',
      birthDate: '2021-11-17',
      gender: 'female',
      className: '7A1',
      status: 'studying',
      phone: '0901234567',
      email: null,
      address: null,
      enrollmentDate: '2026-11-17',
      consent: false,
      note: null,
    });
  });

  it('một dòng báo MỌI lỗi, mỗi lỗi nêu cột; số dòng theo tệp gốc, dòng trống bỏ qua (AC-14.11, 14.18, 14.19b)', async () => {
    const r = await checked(csvFile('', 'HS0300,Lê Văn 3,10-06-2013,Khác,13Z9,12'));
    expect(r.valid).toEqual([]);
    expect(r.failed).toHaveLength(1);
    expect(r.failed[0].row).toBe(3);
    expect(r.failed[0].errors.map((e) => [e.field, e.code])).toEqual([
      ['birthDate', IMPORT_ERROR.dateUnreadable],
      ['gender', IMPORT_ERROR.valueNotAccepted],
      ['className', IMPORT_ERROR.valueNotAccepted],
      ['name', 'SAMPLE_CATALOG.STUDENT.NAME_INVALID'],
      ['phone', 'SAMPLE_CATALOG.STUDENT.PHONE_INVALID'],
    ]);
    expect(r.failed[0].values?.['name']).toBe('Lê Văn 3');
  });

  it('ô trống của cột bắt buộc: lỗi nhập hay chọn theo kiểu ô (AC-14.11)', async () => {
    const r = await checked(csvFile(',Trần B,,,,'));
    expect(r.failed[0].errors.map((e) => [e.field, e.code])).toEqual([
      ['code', IMPORT_ERROR.requiredEnter],
      ['birthDate', IMPORT_ERROR.requiredEnter],
      ['gender', IMPORT_ERROR.requiredChoose],
      ['className', IMPORT_ERROR.requiredChoose],
      ['phone', IMPORT_ERROR.requiredEnter],
    ]);
  });

  it('trùng mã: với mã đang có (không phân biệt hoa/thường) hay dòng hợp lệ trước; dòng lỗi KHÔNG chiếm mã (BR-31, AC-14.34 … 14.38)', async () => {
    const ctx = { ...CTX, existingCodes: new Set(['HS0001']) };
    const ok = (code: string): string => `${code},Trần B,10/06/2013,Nam,7A1,0901234567`;
    const r = await checked(
      csvFile(
        ok('hs0001'),
        ok('HS0210'),
        ok('HS0210'),
        'HS0220,Lê Văn 3,10/06/2013,Nam,7A1,0901234567',
        ok('HS0220'),
      ),
      ctx,
    );
    expect(r.valid.map((v) => [v.row, v.input.code])).toEqual([
      [3, 'HS0210'],
      [6, 'HS0220'],
    ]);
    expect(r.duplicateCount).toBe(2);
    expect(r.failed.map((f) => [f.row, f.errors[0].code])).toEqual([
      [2, IMPORT_ERROR.duplicateRow],
      [4, IMPORT_ERROR.duplicateRow],
      [5, 'SAMPLE_CATALOG.STUDENT.NAME_INVALID'],
    ]);
  });

  it('cột lạ báo ở ignoredColumns mà vẫn kiểm các dòng; cột Lỗi của tệp dòng lỗi bỏ qua im lặng (AC-14.8)', async () => {
    const file = new File(
      [`${HEADER},Khối,Lỗi\r\nHS0310,Trần B,10/06/2013,Nam,7A1,0901234567,7,x\r\n`],
      'a.csv',
    );
    const r = await checked(file);
    expect(r.ignoredColumns).toEqual(['Khối']);
    expect(r.valid).toHaveLength(1);
  });

  it('tệp rỗng, byte không phải UTF-8 là không đọc được (AC-14.3, 14.19e)', async () => {
    for (const bytes of [new Uint8Array([]), new Uint8Array([0xc3, 0x28, 0x41])]) {
      const r = await checkStudentFile(new File([bytes], 'a.csv'), CTX);
      expect(isFileError(r) && r.code).toBe(IMPORT_ERROR.unreadable);
    }
  });

  it('CSV UTF-8 có hay không BOM, phân tách bằng , hay ;, tab (AC-14.19d)', async () => {
    const row = 'HS0320,Đặng Thị Ánh Tuyết,10/06/2013,Nữ,7A1,0901234567';
    const text = (sep: string): string =>
      `${HEADER.replaceAll(',', sep)}\r\n${row.replaceAll(',', sep)}\r\n`;
    const bom = String.fromCharCode(0xfeff);
    for (const sep of [',', ';', '\t']) {
      for (const prefix of ['', bom]) {
        const r = await checked(new File([prefix + text(sep)], 'a.csv'));
        expect(r.valid[0]?.input.name, `${sep} ${prefix.length}`).toBe('Đặng Thị Ánh Tuyết');
      }
    }
  });

  it('CSV: gỡ một dấu nháy đơn đứng trước ký tự công thức; giá trị công thức không bị từ chối (BR-34, AC-14.45, 14.47)', async () => {
    const r = await checked(
      new File(
        [
          `${HEADER},Địa chỉ,Ghi chú\r\nHS0330,Trần B,10/06/2013,Nam,7A1,0901234567,'=1+1,-5 Lê Lợi\r\n`,
        ],
        'a.csv',
      ),
    );
    expect(r.valid[0].input.address).toBe('=1+1');
    expect(r.valid[0].input.note).toBe('-5 Lê Lợi');
  });

  it.each(['csv', 'xlsx', 'xls'] as const)(
    'xuất rồi nhập lại (%s): không lỗi tiêu đề, không cột bị bỏ qua, dữ liệu nguyên vẹn (AC-14.41 … 14.44, 14.40)',
    async (format) => {
      const rows = ['HS0001', 'HS0030', 'HS0050', 'HS0120', 'HS0160'].map(by);
      const risky = { ...by('HS0001'), code: 'HS0201', address: '=1+1', note: '+84 912' };
      const all = [...rows, risky];
      const blob =
        format === 'csv'
          ? new Blob([studentsCsv(all, t)])
          : await writeWorkbook(studentsTable(all, t), format);
      const r = await checked(new File([await blob.arrayBuffer()], `x.${format}`));
      expect(r.ignoredColumns).toEqual([]);
      expect(r.failed).toEqual([]);
      expect(r.valid).toHaveLength(6);
      const got = (code: string) => r.valid.find((v) => v.input.code === code)?.input;
      expect(got('HS0001')?.address).toBe(by('HS0001').address);
      expect(got('HS0030')?.note).toBe(by('HS0030').note);
      expect(got('HS0050')).toEqual(
        expect.objectContaining({ email: null, address: null, note: null }),
      );
      expect(got('HS0120')?.status).toBe('left');
      expect(got('HS0160')?.name).toBe('Đặng Thị Ánh Tuyết');
      expect(got('HS0201')).toEqual(expect.objectContaining({ address: '=1+1', note: '+84 912' }));
    },
  );

  it('ô kiểu ngày của bảng tính đọc thành ngày; ô số ở cột chữ không tự thêm số 0 đầu (AC-14.14a, 14.19)', async () => {
    const { loadXlsx } = await import('./student-spreadsheet');
    const xlsx = await loadXlsx();
    const sheet = xlsx.utils.aoa_to_sheet([
      HEADER.split(','),
      ['HS0400', 'Ngô Văn A', null, 'Nam', '6a1', 901234567],
    ]);
    sheet['C2'] = { t: 'n', v: 41435, z: 'dd/mm/yyyy' };
    const book = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(book, sheet, 'S');
    const bytes = xlsx.write(book, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const r = await checked(new File([bytes], 'd.xlsx'));
    expect(r.failed[0].values).toEqual(
      expect.objectContaining({ birthDate: '2013-06-10', phone: '901234567' }),
    );
    expect(r.failed[0].errors.map((e) => e.field)).toEqual(['phone']);
  });
});

describe('student-import — tệp mẫu và tệp dòng lỗi (BR-33)', () => {
  it('tệp mẫu: tên cố định, một sheet, đúng một dòng tiêu đề là nhãn mười hai trường, không dòng ví dụ', async () => {
    expect(TEMPLATE_FILE_NAME).toBe('hoc-sinh-mau-nhap.xlsx');
    expect(templateTable(t)).toEqual([STUDENT_FIELDS.map((f) => t(f.labelKey))]);
    const table = await readTable(await (await buildTemplateFile(t)).arrayBuffer());
    expect(table.headers).toEqual(STUDENT_FIELDS.map((f) => t(f.labelKey)));
    expect(table.rows).toEqual([]);
  });

  it('tệp dòng lỗi: các cột của tệp mẫu cộng cột Lỗi chứa mọi lỗi của dòng; nhập lại không có cảnh báo cột (đề xuất)', async () => {
    const r = await checked(csvFile('HS0300,Lê Văn 3,10-06-2013,Khác,13Z9,12'));
    const table = errorRowsTable(r.failed, t, 'Lỗi', (e) => e.code);
    expect(table[0]).toEqual([...STUDENT_FIELDS.map((f) => t(f.labelKey)), 'Lỗi']);
    expect(table[1].slice(0, 5)).toEqual(['HS0300', 'Lê Văn 3', '10-06-2013', 'Khác', '13Z9']);
    expect(table[1].at(-1)).toContain('Ngày sinh: SAMPLE_CATALOG.STUDENT.DATE_UNREADABLE');
    expect(table[1].at(-1)).toContain('Số điện thoại: SAMPLE_CATALOG.STUDENT.PHONE_INVALID');
    const again = await checked(
      new File([await (await buildErrorFile(table)).arrayBuffer()], 'e.xlsx'),
    );
    expect(again.ignoredColumns).toEqual([]);
    expect(again.failed).toHaveLength(1);
  });

  it("tên tệp dòng lỗi hoc-sinh-dong-loi-<yyyyMMdd'T'HHmmss'Z'>.xlsx theo UTC", () => {
    expect(errorFileName(new Date(Date.UTC(2026, 10, 17, 8, 30, 0)))).toBe(
      'hoc-sinh-dong-loi-20261117T083000Z.xlsx',
    );
  });
});
