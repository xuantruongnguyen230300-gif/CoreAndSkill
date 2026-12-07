import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { QUESTION_IMPORT_FIELDS } from './models/question-import';
import { QUESTION_TYPES, type Question } from './models/question.model';
import { QuestionsService } from './services/questions.service';

const k = (path: string): string => `nongNghiep.questions.${path}`;

/**
 * Cấu hình danh sách Câu hỏi — `Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`, mục *Danh sách câu hỏi*. Dùng trang
 * danh sách chung của khuôn danh mục (K1): cột Mã · Nội dung · Loại · Trạng thái; lọc theo Loại (bốn giá trị cố định) và
 * Trạng thái, KHÔNG bật sẵn điều kiện nào; có Nhập (cần cả `import` và `create`) và Xuất. KHÔNG cột Nguồn dữ liệu. Thêm / Sửa
 * là TRANG riêng (`formMode: 'page'`, tuyến `new`, `:id/edit` của `questions.routes.ts`) — theo spec mục *Trang thêm / sửa
 * câu hỏi* (người dùng chốt 2026-12-03). Hộp xem hiện đáp án và cờ đúng; nơi dùng khi xoá: bộ câu hỏi.
 */
export const QUESTIONS_SCREEN: CatalogScreenDef<Question> = {
  resource: 'questions',
  i18n: 'questions',
  menuGroupKey: 'menu.nong-nghiep-internal-control',
  api: QuestionsService,
  formMode: 'page',
  defaultSort: 'code',
  hasSource: false,
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('col.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'content', labelKey: k('col.content'), grow: true, sortable: true, width: '28rem' },
    {
      key: 'type',
      labelKey: k('col.type'),
      sortable: true,
      width: '14rem',
      i18nPrefix: 'nongNghiep.questions.type',
    },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    {
      key: 'type',
      labelKey: k('col.type'),
      options: QUESTION_TYPES.map((t) => ({ value: wire(t), labelKey: k(`type.${t}`) })),
    },
  ],
  sections: [],
  detail: [
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.type'), field: 'type', i18nPrefix: 'nongNghiep.questions.type' },
    { labelKey: k('form.field.content'), field: 'content', full: true, multiline: true },
    { labelKey: k('form.field.scoringGuide'), field: 'scoringGuide', full: true, multiline: true },
  ],
  detailTables: [
    {
      titleKey: k('form.options'),
      rowsField: 'options',
      captionKey: k('detail.optionsCaption'),
      indexLabelKey: k('detail.optionNo'),
      columns: [
        { labelKey: k('detail.optionText'), field: 'text' },
        { labelKey: k('form.optionCorrect'), field: 'isCorrect', flag: true },
      ],
    },
  ],
  inUse: [{ param: 'SetCount', key: k('inUse.bySets') }],
  importFields: QUESTION_IMPORT_FIELDS,
  toFormValue: (r) => ({ fields: { code: r.code, content: r.content }, rows: {} }),
};

/** Mã trên dây của bộ lọc Loại (card §2: một trong bốn mã). */
function wire(type: (typeof QUESTION_TYPES)[number]): string {
  return {
    single: 'SINGLE_CHOICE',
    multiple: 'MULTI_CHOICE',
    freeText: 'FREE_TEXT',
    scale: 'SCALE',
  }[type];
}
