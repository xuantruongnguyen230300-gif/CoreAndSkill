import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { FIELD_OPTIONS, PATHOGEN_GROUP_OPTIONS } from '../shared/catalog/models/catalog-units';
import { PATHOGEN_IMPORT_FIELDS } from './models/pathogen-import';
import { PATHOGEN_MAX, type Pathogen } from './models/pathogen.model';
import { PathogensService } from './services/pathogens.service';

const k = (path: string): string => `nongNghiep.pathogens.${path}`;
const GROUP_PREFIX = 'nongNghiep.chung.nhomTacNhan';

/**
 * Cấu hình màn Tác nhân gây hại — `Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`, mục *Danh sách tác nhân gây hại*.
 * Mười ô nên Thêm / Sửa là TRANG riêng (K4). 🚧 KHÔNG có khối *Hình ảnh*, *Tài liệu đính kèm* (K6): chưa có hợp đồng tải tệp
 * (như Thuốc BVTV, Giống cây trồng) — `app-file-attachments` đã có ở `shared/` để gắn lại khi đó. Hình dạng trên dây theo card
 * `pathogens.md`.
 */
export const PATHOGENS_SCREEN: CatalogScreenDef<Pathogen> = {
  resource: 'pathogens',
  i18n: 'pathogens',
  menuGroupKey: 'menu.nong-nghiep-disease-catalog',
  api: PathogensService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'scientificName',
      labelKey: k('column.scientificName'),
      sortable: true,
      width: '14rem',
    },
    {
      key: 'field',
      labelKey: k('column.field'),
      width: '9rem',
      i18nPrefix: 'nongNghiep.chung.linhVuc',
    },
    {
      key: 'pathogenGroup',
      labelKey: k('column.pathogenGroup'),
      i18nPrefix: GROUP_PREFIX,
      sortable: true,
      width: '14rem',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'pathogenGroup', labelKey: k('filter.pathogenGroup'), options: PATHOGEN_GROUP_OPTIONS },
  ],
  sections: [
    {
      id: 'basic',
      titleKey: k('form.section.basic'),
      fields: [
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: PATHOGEN_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: PATHOGEN_MAX.name,
        },
        {
          key: 'scientificName',
          type: 'text',
          labelKey: k('form.field.scientificName'),
          maxLength: PATHOGEN_MAX.scientificName,
        },
        {
          key: 'field',
          type: 'select',
          labelKey: k('form.field.field'),
          required: true,
          options: FIELD_OPTIONS,
          defaultValue: 'CROP',
        },
        {
          key: 'pathogenGroup',
          type: 'select',
          labelKey: k('form.field.pathogenGroup'),
          required: true,
          options: PATHOGEN_GROUP_OPTIONS,
          span: 'full',
        },
      ],
    },
    {
      id: 'extra',
      titleKey: k('form.section.extra'),
      fields: [
        {
          key: 'citation',
          type: 'text',
          labelKey: k('form.field.citation'),
          maxLength: PATHOGEN_MAX.citation,
          span: 'full',
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: PATHOGEN_MAX.description,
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
    { labelKey: k('form.field.scientificName'), field: 'scientificName' },
    { labelKey: k('form.field.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
    { labelKey: k('form.field.pathogenGroup'), field: 'pathogenGroup', i18nPrefix: GROUP_PREFIX },
    { labelKey: k('form.field.citation'), field: 'citation', full: true },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'DiseaseCount', key: k('inUse.byDiseases') }],
  importFields: PATHOGEN_IMPORT_FIELDS,
  library: {
    resource: 'pathogens',
    columns: [
      { field: 'scientificName', headerKey: k('column.scientificName') },
      { field: 'pathogenGroup', headerKey: k('column.pathogenGroup'), i18nPrefix: GROUP_PREFIX },
    ],
    filter: {
      param: 'pathogenGroup',
      labelKey: k('filter.pathogenGroup'),
      options: PATHOGEN_GROUP_OPTIONS,
    },
  },
  toFormValue: (r) => ({
    fields: {
      field: r.field.toUpperCase(),
      code: r.code,
      name: r.name,
      scientificName: r.scientificName,
      pathogenGroup: r.pathogenGroup,
      citation: r.citation,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
