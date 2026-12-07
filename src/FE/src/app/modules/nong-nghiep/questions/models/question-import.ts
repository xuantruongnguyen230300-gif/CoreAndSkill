import type { KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';

const field = (path: string): string => `nongNghiep.questions.form.field.${path}`;
const OPTION_COUNT = 10;

/**
 * Cột của tệp mẫu nhập câu hỏi — card `questions.md` §7, `CQ-AC-05.1`: Mã, Nội dung, Loại (ghi bằng NHÃN tiếng Việt, K11),
 * Hướng dẫn chấm, Đáp án 1…Đáp án 10, Đáp án đúng (số của ô đáp án, nhiều đáp án cách bằng `;`). Đáp án là cột phẳng vì nguồn
 * nghiệp vụ khai vậy (`P6-Q06`; spec màn 74, *Cần chốt* 4). Lần khai DUY NHẤT phía FE (ADR-0158 quyết định 35).
 */
export const QUESTION_IMPORT_FIELDS: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: field('code'), required: true, type: 'text' },
  { key: 'content', labelKey: field('content'), required: true, type: 'text' },
  {
    key: 'type',
    labelKey: field('type'),
    required: true,
    type: 'choice',
    options: [
      { code: 'SINGLE_CHOICE', labelKey: 'nongNghiep.questions.type.single' },
      { code: 'MULTI_CHOICE', labelKey: 'nongNghiep.questions.type.multiple' },
      { code: 'FREE_TEXT', labelKey: 'nongNghiep.questions.type.freeText' },
      { code: 'SCALE', labelKey: 'nongNghiep.questions.type.scale' },
    ],
  },
  { key: 'scoringGuide', labelKey: field('scoringGuide'), required: false, type: 'text' },
  ...Array.from({ length: OPTION_COUNT }, (_, i): KhaiBaoTruong => ({
    key: `option${i + 1}`,
    labelKey: `nongNghiep.questions.import.option${i + 1}`,
    required: false,
    type: 'text',
  })),
  {
    key: 'correctAnswers',
    labelKey: 'nongNghiep.questions.import.correctAnswers',
    required: false,
    type: 'text',
  },
];
