import {
  STUDENT_CLASSES,
  type Gender,
  type Student,
  type StudentStatus,
} from '../models/student.model';
import { normalizeText } from './student-query';

/**
 * Ngày mốc của bộ dữ liệu mẫu: mọi ngày sinh ra không vượt nó, nên bộ dữ liệu giống hệt nhau ở mọi lần tải trang
 * (business-rules.md §7.2 — tất định). Không phải "hôm nay" của luật kiểm form.
 */
export const SEED_REFERENCE_DATE = '2026-11-16';

/** Số học sinh mẫu và khoảng mã của từng khối (business-rules.md §7.2). */
const SEED_SIZE = 200;
const LAST_CODE_OF_GRADE: readonly (readonly [number, number])[] = [
  [6, 30],
  [7, 60],
  [8, 90],
  [9, 120],
  [10, 148],
  [11, 174],
  [12, 200],
];

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng'];
const FAMILY_RARE = ['Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Đinh', 'Tôn Thất', 'Âu Dương'];
const MIDDLE: Readonly<Record<Gender, readonly string[]>> = {
  male: ['Văn', 'Minh', 'Đức', 'Hữu', 'Quang', 'Gia', 'Thành', 'Văn Minh', 'Hoàng Gia'],
  female: ['Thị', 'Ngọc', 'Thu', 'Thanh', 'Bảo', 'Thị Thu', 'Ngọc Bảo', 'Khánh'],
};
/** Không có "Anh", "Ánh": ca tìm `dang thi anh` chỉ ra đúng `HS0160` (AC-02.3). */
const GIVEN: Readonly<Record<Gender, readonly string[]>> = {
  male: ['An', 'Bình', 'Cường', 'Dũng', 'Đạt', 'Đông', 'Hải', 'Hiếu', 'Huy', 'Khoa', 'Long', 'Nam'],
  female: [
    'Chi',
    'Diệp',
    'Dung',
    'Giang',
    'Hà',
    'Hạnh',
    'Hoa',
    'Hương',
    'Lan',
    'Linh',
    'Mai',
    'My',
  ],
};
const STREETS = ['Nguyễn Trãi', 'Lê Lợi', 'Trần Hưng Đạo', 'Hai Bà Trưng', 'Điện Biên Phủ'];
const DISTRICTS = ['Quận 1', 'Quận 3', 'Quận 5', 'Quận Bình Thạnh', 'Quận Gò Vấp'];
/** Học sinh ghim — business-rules.md §7.3: ca kiểm đọc đúng các mã này. */
const PINNED_NAME: Readonly<Record<number, string>> = {
  1: 'Nguyễn Văn An',
  75: 'Trần Thị Mai',
  76: 'Trần Thị Mai',
  99: 'Tôn Thất Nguyễn Phước Hoàng Bảo Minh Khôi Nguyên Thiện Trường Giang',
  160: 'Đặng Thị Ánh Tuyết',
};
const NOTE_MULTILINE =
  'Cần theo dõi thêm, phụ huynh đã liên hệ.\n' +
  'Giáo viên chủ nhiệm ghi: "học tốt môn Toán", cần cố gắng môn Văn.\n' +
  'Đã nhắc nhở hai lần.';
const NOTE_500 = 'Ghi chú dài để kiểm tra giới hạn năm trăm ký tự của ô ghi chú. '
  .repeat(10)
  .slice(0, 500);

/** Bộ sinh số giả tất định (mulberry32): cùng hạt giống thì cùng dãy, ở mọi trình duyệt. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n: number, width: number): string => String(n).padStart(width, '0');

/** Ngày ISO cộng `days` ngày, tính theo UTC để không lệch múi giờ. */
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);
}

function gradeOfIndex(i: number): number {
  return (LAST_CODE_OF_GRADE.find(([, last]) => i <= last) ?? LAST_CODE_OF_GRADE[0])[0];
}

/** Lớp của học sinh thứ `i`: chia đều khoảng mã của khối cho ba lớp, theo thứ tự — sĩ số 8–10 (§7.2). */
function classOfIndex(i: number, grade: number): string {
  const idx = LAST_CODE_OF_GRADE.findIndex(([g]) => g === grade);
  const first = idx === 0 ? 1 : LAST_CODE_OF_GRADE[idx - 1][1] + 1;
  const size = LAST_CODE_OF_GRADE[idx][1] - first + 1;
  const part = Math.min(2, Math.floor(((i - first) * 3) / size));
  return STUDENT_CLASSES.filter((c) => c.grade === grade)[part].name;
}

/** Trạng thái: 24 Đã nghỉ (mã chia hết cho 8, trừ HS0200), 16 Bảo lưu (mã chia 12 dư 6, trừ HS0198), còn lại Đang học. */
function statusOfIndex(i: number): StudentStatus {
  if (i % 8 === 0 && i !== SEED_SIZE) return 'left';
  if (i % 12 === 6 && i !== 198) return 'onHold';
  return 'studying';
}

/** 98 Nữ: mã chẵn trừ HS0002, HS0004, HS0008, cộng HS0075 (§7.2, §7.3). */
function genderOfIndex(i: number): Gender {
  const female = (i % 2 === 0 && ![2, 4, 8].includes(i)) || i === 75;
  return female ? 'female' : 'male';
}

function pick<T>(list: readonly T[], r: () => number): T {
  return list[Math.floor(r() * list.length)];
}

function nameOf(i: number, gender: Gender, r: () => number): string {
  const family = i % 9 === 4 ? pick(FAMILY_RARE, r) : pick(FAMILY, r);
  return PINNED_NAME[i] ?? `${family} ${pick(MIDDLE[gender], r)} ${pick(GIVEN[gender], r)}`;
}

function studentOf(i: number, r: () => number): Student {
  const code = `HS${pad(i, 4)}`;
  const grade = gradeOfIndex(i);
  const gender = genderOfIndex(i);
  const name = nameOf(i, gender, r);
  const birthDate =
    i === 1
      ? '2015-03-12'
      : `${2015 - (grade - 6)}-${pad(1 + Math.floor(r() * 12), 2)}-${pad(1 + Math.floor(r() * 28), 2)}`;
  const firstDay = `${2026 - (grade - 6)}-09-05`;
  // ~10% chuyển đến giữa chừng: ngày bất kỳ sau ngày vào khối 6, trước ngày mốc ít nhất hai ngày.
  const room = daysBetween(firstDay, SEED_REFERENCE_DATE) - 2;
  const enrollmentDate =
    i % 10 === 3 ? addDays(firstDay, 1 + Math.floor(r() * Math.min(400, room))) : firstDay;
  const given = name.split(' ').at(-1) ?? 'hs';
  const hasEmail = ![0, 5, 7].includes(i % 10);
  const hasAddress = i % 5 !== 0;
  const note =
    i === 30 ? NOTE_MULTILINE : i === 31 ? NOTE_500 : i % 7 === 2 ? 'Học sinh năng động.' : null;
  return {
    id: `st-${pad(i, 4)}`,
    code,
    name,
    birthDate,
    gender,
    className: classOfIndex(i, grade),
    grade,
    status: statusOfIndex(i),
    phone: `09${pad(Math.floor(r() * 1e8), 8)}`,
    email: hasEmail ? `${normalizeText(given)}.${code.toLowerCase()}@hocsinh.example` : null,
    address:
      i === 1
        ? '12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh'
        : hasAddress
          ? `${1 + Math.floor(r() * 300)} ${pick(STREETS, r)}, ${pick(DISTRICTS, r)}, TP. Hồ Chí Minh`
          : null,
    enrollmentDate,
    consent: i === 1 || r() < 0.6,
    note,
  };
}

/** Bộ dữ liệu mẫu 200 học sinh, tất định (business-rules.md §7.2, §7.3). */
export function seedStudents(): Student[] {
  const r = random(20261117);
  const students: Student[] = [];
  for (let i = 1; i <= SEED_SIZE; i++) students.push(studentOf(i, r));
  return students;
}
