import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { QUESTION_GROUP_MAX, type QuestionGroup } from './models/question-group.model';
import { QuestionGroupsService } from './services/question-groups.service';

const k = (path: string): string => `nongNghiep.questionGroups.${path}`;

/**
 * Cấu hình màn Nhóm câu hỏi — `Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`, mục *Danh sách nhóm câu hỏi*. Bốn
 * ô: Mã, Tên, Mô tả, Hoạt động; Thêm / Sửa là hộp `md` (K3). KHÔNG cột Nguồn dữ liệu, KHÔNG Nhập, Xuất, Thêm từ hệ thống
 * (`hasSource: false`, `exportable: false`). Nơi dùng khi xoá: bộ câu hỏi (`SetCount`, card `question-groups.md` §1).
 * Chip *Hoạt động* bật sẵn (`NCH-AC-01.1`): `defaultFilters`, gỡ được, mặc định không lên URL.
 */
export const QUESTION_GROUPS_SCREEN: CatalogScreenDef<QuestionGroup> = {
  resource: 'question-groups',
  i18n: 'questionGroups',
  menuGroupKey: 'menu.nong-nghiep-internal-control',
  api: QuestionGroupsService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  hasSource: false,
  exportable: false,
  defaultFilters: { isActive: 'true' },
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '18rem' },
    { key: 'description', labelKey: k('column.description'), width: '22rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [],
  sections: [
    {
      id: 'basic',
      fields: [
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: QUESTION_GROUP_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: QUESTION_GROUP_MAX.name,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: QUESTION_GROUP_MAX.description,
          counter: true,
          span: 'full',
        },
        {
          key: 'isActive',
          type: 'checkbox',
          labelKey: 'nongNghiep.chung.trangThai.active',
          defaultValue: true,
          span: 'full',
        },
      ],
    },
  ],
  detail: [
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'SetCount', key: k('inUse.bySets') }],
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
