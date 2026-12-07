import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { CONTROL_TYPES, type QuestionSet } from './models/question-set.model';
import { QuestionSetsService } from './services/question-sets.service';

const k = (path: string): string => `nongNghiep.questionSets.${path}`;

const CONTROL_WIRE: Readonly<Record<(typeof CONTROL_TYPES)[number], string>> = {
  survey: 'SURVEY',
  inspection: 'INSPECTION',
  riskAssessment: 'RISK_ASSESSMENT',
  audit: 'INTERNAL_AUDIT',
};

/**
 * Cấu hình danh sách Bộ câu hỏi — `Design/Screens/75-nong-nghiep-bo-cau-hoi.md`, mục *Danh sách bộ câu hỏi*. Trang danh sách
 * chung của khuôn danh mục (K1): cột Mã · Tên · Loại kiểm soát · Số câu hỏi · Ngày tạo · Trạng thái; lọc theo Loại kiểm soát và
 * Trạng thái, KHÔNG bật sẵn điều kiện nào; có Xuất, KHÔNG Nhập; KHÔNG cột Nguồn dữ liệu. Thêm / Sửa là TRANG riêng
 * (`QuestionSetFormPage`, K4). `show` mở hộp xem với cây nhóm → câu trải phẳng. Nơi dùng khi xoá: kế hoạch kiểm soát
 * (`PlanCount`). Lệch spec: cột *Ngày tạo* hiện cả giờ (khuôn cột chỉ có định dạng ngày giờ) — báo ở báo cáo lượt.
 */
export const QUESTION_SETS_SCREEN: CatalogScreenDef<QuestionSet> = {
  resource: 'question-sets',
  i18n: 'questionSets',
  menuGroupKey: 'menu.nong-nghiep-internal-control',
  api: QuestionSetsService,
  formMode: 'page',
  defaultSort: 'code',
  hasSource: false,
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('col.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('col.name'), grow: true, sortable: true, width: '22rem' },
    {
      key: 'controlType',
      labelKey: k('col.controlType'),
      sortable: true,
      width: '14rem',
      i18nPrefix: 'nongNghiep.questionSets.controlType',
    },
    {
      key: 'questionCount',
      labelKey: k('col.questionCount'),
      sortable: true,
      align: 'end',
      width: '10rem',
    },
    {
      key: 'createdAt',
      labelKey: k('col.createdAt'),
      sortable: true,
      format: 'dateTime',
      width: '12rem',
    },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    {
      key: 'controlType',
      labelKey: k('col.controlType'),
      options: CONTROL_TYPES.map((t) => ({
        value: CONTROL_WIRE[t],
        labelKey: k(`controlType.${t}`),
      })),
    },
  ],
  sections: [],
  detail: [
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    {
      labelKey: k('form.field.controlType'),
      field: 'controlType',
      i18nPrefix: 'nongNghiep.questionSets.controlType',
    },
    { labelKey: k('form.field.passThreshold'), field: 'passThresholdText' },
    {
      labelKey: k('form.field.scoringMethod'),
      field: 'scoringMethod',
      i18nPrefix: 'nongNghiep.questionSets.scoring',
    },
    { labelKey: k('form.field.note'), field: 'note', full: true, multiline: true },
  ],
  detailTables: [
    {
      titleKey: k('form.section.structure'),
      rowsField: 'outline',
      captionKey: k('detail.outlineCaption'),
      indexLabelKey: k('detail.outlineNo'),
      columns: [
        { labelKey: k('detail.outlineText'), field: 'text' },
        {
          labelKey: k('detail.outlineType'),
          field: 'type',
          i18nPrefix: 'nongNghiep.questions.type',
        },
      ],
    },
  ],
  inUse: [{ param: 'PlanCount', key: k('inUse.byPlans') }],
  toFormValue: (r) => ({ fields: { code: r.code, name: r.name }, rows: {} }),
};
