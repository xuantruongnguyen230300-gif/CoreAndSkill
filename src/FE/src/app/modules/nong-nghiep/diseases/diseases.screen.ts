import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  FIELD_OPTIONS,
  LEGAL_CATEGORY_OPTIONS,
  PATHOGEN_GROUP_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import { DISEASE_IMPORT_FIELDS } from './models/disease-import';
import { DISEASE_MAX, type Disease } from './models/disease.model';
import { DiseasesService } from './services/diseases.service';

const k = (path: string): string => `nongNghiep.diseases.${path}`;

/**
 * Cấu hình màn Dịch bệnh, dịch hại — `Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`, mục *Danh sách dịch bệnh, dịch hại*.
 * Mười bốn ô nên Thêm / Sửa là TRANG riêng (K4), ba phần. Nhóm tác nhân và nhóm nuôi trồng chỉ THU HẸP ô kế bên, không lưu
 * (`submit: false`, `softParent`): tác nhân một giá trị bị xoá khi không còn thuộc nhóm mới, loài (ô CHỌN NHIỀU) giữ nguyên khi
 * đổi nhóm — ngoại lệ có chủ đích của K7 (spec 47). 🚧 KHÔNG có khối *Hình ảnh*, *Tài liệu đính kèm* (K6): chưa có hợp đồng tải
 * tệp — `app-file-attachments` đã có ở `shared/` để gắn lại khi đó. Hình dạng trên dây theo card `diseases.md`. Hộp *Thêm từ hệ thống* KHÔNG có bộ lọc: card §7 khai bộ lọc `pathogenKey` (khoá bản mẫu
 * của tác nhân), còn spec 47 đòi lọc theo nhóm tác nhân — lệch, chờ người dùng chọn (thư viện rỗng ở bản đầu nên chưa ảnh hưởng).
 */
export const DISEASES_SCREEN: CatalogScreenDef<Disease> = {
  resource: 'diseases',
  i18n: 'diseases',
  menuGroupKey: 'menu.nong-nghiep-disease-catalog',
  api: DiseasesService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: ['cropGroups', 'cropSpecies', 'pathogens', 'diseaseLocations'],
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
      key: 'pathogenName',
      labelKey: k('column.pathogen'),
      sortable: true,
      width: '14rem',
    },
    { key: 'species', labelKey: k('column.species'), field: 'speciesText', width: '18rem' },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [
    { key: 'pathogenGroup', labelKey: k('filter.pathogenGroup'), options: PATHOGEN_GROUP_OPTIONS },
    { key: 'cropGroupId', labelKey: k('filter.cropGroup'), lookup: 'cropGroups' },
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
          maxLength: DISEASE_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: DISEASE_MAX.name,
        },
        {
          key: 'scientificName',
          type: 'text',
          labelKey: k('form.field.scientificName'),
          maxLength: DISEASE_MAX.scientificName,
        },
        {
          key: 'field',
          type: 'select',
          labelKey: k('form.field.field'),
          required: true,
          options: FIELD_OPTIONS,
          defaultValue: 'CROP',
        },
      ],
    },
    {
      id: 'target',
      titleKey: k('form.section.target'),
      fields: [
        {
          key: 'pathogenGroup',
          type: 'select',
          labelKey: k('form.field.pathogenGroup'),
          options: PATHOGEN_GROUP_OPTIONS,
          submit: false,
        },
        {
          key: 'pathogenId',
          type: 'combobox',
          labelKey: k('form.field.pathogen'),
          lookup: 'pathogens',
          parentKey: 'pathogenGroup',
          parentField: 'pathogenGroup',
          parentLabelKey: k('form.field.pathogenGroup'),
          softParent: true,
          currentLabelField: 'pathogenName',
          currentActiveField: 'pathogenIsActive',
        },
        {
          key: 'cropGroupId',
          type: 'combobox',
          labelKey: k('form.field.cropGroup'),
          lookup: 'cropGroups',
          submit: false,
        },
        {
          key: 'speciesIds',
          type: 'combobox',
          multiple: true,
          labelKey: k('form.field.species'),
          lookup: 'cropSpecies',
          parentKey: 'cropGroupId',
          parentField: 'cropGroupId',
          parentLabelKey: k('form.field.cropGroup'),
          softParent: true,
          currentItemsField: 'species',
        },
        {
          key: 'diseaseLocationId',
          type: 'combobox',
          labelKey: k('form.field.location'),
          lookup: 'diseaseLocations',
          currentLabelField: 'diseaseLocationName',
          currentActiveField: 'diseaseLocationIsActive',
          span: 'full',
        },
        {
          key: 'legalCategory',
          type: 'select',
          labelKey: k('form.field.legalCategory'),
          options: LEGAL_CATEGORY_OPTIONS,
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
          maxLength: DISEASE_MAX.citation,
          span: 'full',
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: DISEASE_MAX.description,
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
    { labelKey: k('form.field.pathogen'), field: 'pathogenName' },
    { labelKey: k('form.field.location'), field: 'diseaseLocationName' },
    { labelKey: k('form.field.species'), field: 'speciesText', full: true },
    {
      labelKey: k('form.field.legalCategory'),
      field: 'legalCategory',
      i18nPrefix: k('legalCategory'),
      full: true,
    },
    { labelKey: k('form.field.citation'), field: 'citation', full: true },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'PesticideCount', key: k('inUse.byPesticides') }],
  importFields: DISEASE_IMPORT_FIELDS,
  library: {
    resource: 'diseases',
    columns: [
      { field: 'scientificName', headerKey: k('column.scientificName') },
      { field: 'pathogenName', headerKey: k('column.pathogen') },
    ],
  },
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      scientificName: r.scientificName,
      field: r.field.toUpperCase(),
      pathogenGroup: '',
      pathogenId: r.pathogenId,
      cropGroupId: '',
      speciesIds: r.speciesIds,
      diseaseLocationId: r.diseaseLocationId,
      legalCategory: r.legalCategory,
      citation: r.citation,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
