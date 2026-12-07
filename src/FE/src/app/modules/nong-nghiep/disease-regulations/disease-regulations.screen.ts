import type {
  CatalogFieldDef,
  CatalogScreenDef,
} from '../shared/catalog/models/catalog-screen.model';
import { FIELD_OPTIONS } from '../shared/catalog/models/catalog-units';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';
import { PRODUCTION_STANDARDS, standardLabelKey } from '../shared/models/production-standards';
import { DISEASE_REGULATION_MAX, type DiseaseRegulation } from './models/disease-regulation.model';
import { DiseaseRegulationsService } from './services/disease-regulations.service';

const k = (path: string): string => `nongNghiep.diseaseRegulations.${path}`;

const STANDARD_OPTIONS = PRODUCTION_STANDARDS.map((code) => ({
  value: code,
  labelKey: standardLabelKey(code),
}));

/**
 * Cấu hình màn Quy định xử lý dịch bệnh, dịch hại — `Design/Screens/54-nong-nghiep-quy-dinh-dich-benh.md`. Theo khuôn danh mục
 * (`shared/catalog`) nhưng KHÔNG mã, KHÔNG nguồn dữ liệu (`hasSource: false`), không Nhập/Xuất/Thêm từ hệ thống. Hộp `lg` cho
 * Thêm/Sửa (K3). Trạng thái đổi bằng LỆNH RIÊNG (`statusCommand`, menu `…` của dòng): ô *Hoạt động* chỉ ở hộp Thêm và chỉ khi
 * người dùng có quyền `update-status` (`canSetStatus`) — nên cấu hình dựng bằng hàm, tuyến cấp theo quyền của phiên. 🚧 Chưa khối
 * tệp đính kèm: card `disease-regulations.md` chưa có `attachments` (spec màn 54 *Cần chốt* 2).
 */
export function createDiseaseRegulationsScreen(
  canSetStatus: boolean,
): CatalogScreenDef<DiseaseRegulation> {
  const activeField: CatalogFieldDef = {
    key: 'isActive',
    type: 'checkbox',
    labelKey: k('form.field.isActive'),
    defaultValue: true,
    span: 'full',
    mode: 'create',
  };
  return {
    resource: 'disease-regulations',
    i18n: 'diseaseRegulations',
    menuGroupKey: 'menu.nong-nghiep-technical',
    api: DiseaseRegulationsService,
    formMode: 'dialog',
    dialogSize: 'lg',
    defaultSort: 'name',
    hasSource: false,
    exportable: false,
    lookups: ['cropSpecies', 'diseases'],
    statusCommand: { permission: nongNghiepPermission('disease-regulations', 'update-status') },
    columns: [
      {
        key: 'name',
        labelKey: k('column.name'),
        identifier: true,
        grow: true,
        sortable: true,
        width: '18rem',
      },
      {
        key: 'field',
        labelKey: k('column.field'),
        i18nPrefix: 'nongNghiep.chung.linhVuc',
        width: '9rem',
      },
      {
        key: 'disease',
        labelKey: k('column.disease'),
        field: 'diseaseName',
        sortable: true,
        width: '14rem',
      },
      {
        key: 'cropSpecies',
        labelKey: k('column.cropSpecies'),
        field: 'cropSpeciesName',
        sortable: true,
        width: '13rem',
      },
      {
        key: 'standard',
        labelKey: k('column.standard'),
        i18nPrefix: 'nongNghiep.productionGroups.standard',
        sortable: true,
        width: '14rem',
      },
      {
        key: 'updatedAt',
        labelKey: k('column.updatedAt'),
        format: 'dateTime',
        sortable: true,
        width: '12rem',
      },
      {
        key: 'status',
        labelKey: 'nongNghiep.chung.trangThai.nhan',
        kind: 'status',
        sortable: true,
        width: '10rem',
      },
    ],
    filters: [
      { key: 'cropSpeciesId', labelKey: k('filter.cropSpecies'), lookup: 'cropSpecies' },
      { key: 'diseaseId', labelKey: k('filter.disease'), lookup: 'diseases' },
      { key: 'standard', labelKey: k('filter.standard'), options: STANDARD_OPTIONS },
    ],
    sections: [
      {
        id: 'basic',
        fields: [
          {
            key: 'name',
            type: 'text',
            labelKey: k('form.field.name'),
            required: true,
            maxLength: DISEASE_REGULATION_MAX.name,
            span: 'full',
          },
          {
            key: 'field',
            type: 'select',
            labelKey: k('form.field.field'),
            required: true,
            options: FIELD_OPTIONS,
            defaultValue: 'CROP',
            keepOnNew: true,
          },
          {
            key: 'cropSpeciesId',
            type: 'combobox',
            labelKey: k('form.field.cropSpecies'),
            required: true,
            lookup: 'cropSpecies',
            currentLabelField: 'cropSpeciesName',
            currentActiveField: 'cropSpeciesIsActive',
          },
          {
            key: 'diseaseId',
            type: 'combobox',
            labelKey: k('form.field.disease'),
            lookup: 'diseases',
            keepOnNew: false,
            currentLabelField: 'diseaseName',
            currentActiveField: 'diseaseIsActive',
          },
          {
            key: 'standard',
            type: 'combobox',
            labelKey: k('form.field.standard'),
            options: STANDARD_OPTIONS,
          },
          {
            key: 'description',
            type: 'textarea',
            labelKey: k('form.field.description'),
            required: true,
            maxLength: DISEASE_REGULATION_MAX.description,
            counter: true,
            span: 'full',
          },
          ...(canSetStatus ? [activeField] : []),
        ],
      },
    ],
    detail: [
      { labelKey: k('form.field.name'), field: 'name', full: true },
      { labelKey: k('form.field.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
      { labelKey: k('form.field.cropSpecies'), field: 'cropSpeciesName' },
      { labelKey: k('form.field.disease'), field: 'diseaseName' },
      {
        labelKey: k('form.field.standard'),
        field: 'standard',
        i18nPrefix: 'nongNghiep.productionGroups.standard',
      },
      { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
    ],
    inUse: [],
    // Nơi dùng là mùa vụ: hộp nêu tên các mùa vụ (card `disease-regulations.md`, IN_USE: `SeasonCount`, `SeasonNames`).
    inUseSeasons: true,
    toFormValue: (r) => ({
      fields: {
        name: r.name,
        field: 'CROP',
        cropSpeciesId: r.cropSpeciesId,
        diseaseId: r.diseaseId,
        standard: r.standard,
        description: r.description,
      },
      rows: {},
    }),
  };
}
