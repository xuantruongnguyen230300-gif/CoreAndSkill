import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { DISEASE_LOCATION_IMPORT_FIELDS } from './models/disease-location-import';
import { DISEASE_LOCATION_MAX, type DiseaseLocation } from './models/disease-location.model';
import { DiseaseLocationsService } from './services/disease-locations.service';

const k = (path: string): string => `nongNghiep.diseaseLocations.${path}`;

/**
 * Cấu hình màn Vị trí gây bệnh — `Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`, mục *Danh sách vị trí gây bệnh*. Bốn ô:
 * hộp `md` (K3). Lĩnh vực chỉ là CỘT hiện chữ "Trồng trọt" mặc định, KHÔNG có ô ở form (VTG-BR-01). 🚧 KHÔNG có khối *Hình ảnh*
 * (K6): chưa có hợp đồng tải tệp — `app-file-attachments` đã có ở `shared/` để gắn lại khi đó. Thư viện mẫu không có bộ lọc phân
 * loại, hộp chỉ hai cột Mã · Tên. Hình dạng trên dây theo card `disease-locations.md`.
 */
export const DISEASE_LOCATIONS_SCREEN: CatalogScreenDef<DiseaseLocation> = {
  resource: 'disease-locations',
  i18n: 'diseaseLocations',
  menuGroupKey: 'menu.nong-nghiep-disease-catalog',
  api: DiseaseLocationsService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    {
      key: 'field',
      labelKey: k('column.field'),
      width: '9rem',
      i18nPrefix: 'nongNghiep.chung.linhVuc',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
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
          maxLength: DISEASE_LOCATION_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: DISEASE_LOCATION_MAX.name,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: DISEASE_LOCATION_MAX.description,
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
    { labelKey: k('column.field'), field: 'field', i18nPrefix: 'nongNghiep.chung.linhVuc' },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'DiseaseCount', key: k('inUse.byDiseases') }],
  importFields: DISEASE_LOCATION_IMPORT_FIELDS,
  library: {
    resource: 'disease-locations',
    columns: [],
  },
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
