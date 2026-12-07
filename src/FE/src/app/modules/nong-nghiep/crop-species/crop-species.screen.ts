import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  BASE_UNIT_OPTIONS,
  DAYS_MAX,
  YIELD_UNIT_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import { CROP_SPECIES_IMPORT_FIELDS } from './models/crop-species-import';
import { CROP_SPECIES_MAX, type CropSpecies } from './models/crop-species.model';
import { CropSpeciesService } from './services/crop-species.service';

const k = (path: string): string => `nongNghiep.cropSpecies.${path}`;
const DAY_FIELD = { type: 'integer', max: DAYS_MAX, invalidKey: k('validation.days') } as const;

/**
 * Cấu hình màn Loài cây trồng — `Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục *Danh sách loài cây trồng*. Form
 * DÀI (mười hai ô cộng bảng giai đoạn) nên Thêm / Sửa là TRANG riêng (K4). Có đủ Nhập, Xuất, *Thêm từ hệ thống*. Nơi dùng khi
 * xoá: giống, sản phẩm (card `crop-species.md` §4); nhóm sản xuất, dịch bệnh thêm khi các pha đó có bảng.
 */
export const CROP_SPECIES_SCREEN: CatalogScreenDef<CropSpecies> = {
  resource: 'crop-species',
  i18n: 'cropSpecies',
  menuGroupKey: 'menu.nong-nghiep-agri-catalog',
  api: CropSpeciesService,
  formMode: 'page',
  defaultSort: 'code',
  lookups: ['cropGroups'],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '10rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '16rem' },
    { key: 'scientificName', labelKey: k('column.scientificName'), width: '14rem' },
    {
      key: 'cropGroup',
      labelKey: k('column.cropGroup'),
      field: 'cropGroupName',
      width: '12rem',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [{ key: 'cropGroupId', labelKey: k('filter.cropGroup'), lookup: 'cropGroups' }],
  sections: [
    {
      id: 'basic',
      titleKey: k('form.section.basic'),
      fields: [
        {
          key: 'cropGroupId',
          type: 'combobox',
          labelKey: k('form.field.cropGroup'),
          required: true,
          lookup: 'cropGroups',
          currentLabelField: 'cropGroupName',
          currentActiveField: 'cropGroupIsActive',
        },
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: CROP_SPECIES_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: CROP_SPECIES_MAX.name,
          span: 'full',
        },
        {
          key: 'scientificName',
          type: 'text',
          labelKey: k('form.field.scientificName'),
          maxLength: CROP_SPECIES_MAX.scientificName,
        },
        {
          key: 'yieldUnit',
          type: 'select',
          labelKey: k('form.field.yieldUnit'),
          required: true,
          options: YIELD_UNIT_OPTIONS,
        },
        {
          key: 'baseUnit',
          type: 'select',
          labelKey: k('form.field.baseUnit'),
          required: true,
          options: BASE_UNIT_OPTIONS,
        },
        {
          key: 'citation',
          type: 'text',
          labelKey: k('form.field.citation'),
          maxLength: CROP_SPECIES_MAX.citation,
          span: 'full',
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: CROP_SPECIES_MAX.description,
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
    {
      id: 'time',
      titleKey: k('form.section.time'),
      thirds: true,
      fields: [
        { key: 'growthDays', labelKey: k('form.field.growthDays'), ...DAY_FIELD },
        { key: 'harvestDays', labelKey: k('form.field.harvestDays'), ...DAY_FIELD },
        { key: 'restDays', labelKey: k('form.field.restDays'), ...DAY_FIELD },
      ],
    },
    {
      id: 'stages',
      titleKey: k('form.section.stages'),
      rows: {
        key: 'stages',
        legendKey: k('form.section.stages'),
        addKey: k('form.stage.add'),
        rowNameKey: k('form.section.stages'),
        min: 0,
        max: CROP_SPECIES_MAX.stages,
        fields: [
          {
            key: 'name',
            type: 'text',
            labelKey: k('form.stage.name'),
            required: true,
            maxLength: CROP_SPECIES_MAX.stageName,
          },
          {
            key: 'description',
            type: 'textarea',
            labelKey: k('form.stage.description'),
            maxLength: CROP_SPECIES_MAX.stageDescription,
          },
        ],
      },
    },
  ],
  detail: [
    { labelKey: k('form.field.cropGroup'), field: 'cropGroupName' },
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.scientificName'), field: 'scientificName' },
    {
      labelKey: k('form.field.yieldUnit'),
      field: 'yieldUnit',
      i18nPrefix: 'nongNghiep.chung.donVi',
    },
    { labelKey: k('form.field.baseUnit'), field: 'baseUnit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.growthDays'), field: 'growthDays' },
    { labelKey: k('form.field.harvestDays'), field: 'harvestDays' },
    { labelKey: k('form.field.restDays'), field: 'restDays' },
    { labelKey: k('form.field.citation'), field: 'citation', full: true },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  detailTables: [
    {
      titleKey: k('detail.stagesTitle'),
      rowsField: 'stages',
      captionKey: k('detail.stagesCaption'),
      indexLabelKey: k('detail.stageIndex'),
      columns: [
        { labelKey: k('detail.stageName'), field: 'name' },
        { labelKey: k('detail.stageDescription'), field: 'description' },
      ],
    },
  ],
  inUse: [
    { param: 'VarietyCount', key: k('inUse.byVarieties') },
    { param: 'ProductCount', key: k('inUse.byProducts') },
    { param: 'ProductionGroupCount', key: k('inUse.byProductionGroups') },
    { param: 'DiseaseCount', key: k('inUse.byDiseases') },
  ],
  importFields: CROP_SPECIES_IMPORT_FIELDS,
  library: {
    resource: 'crop-species',
    columns: [
      { field: 'scientificName', headerKey: k('column.scientificName') },
      { field: 'cropGroupName', headerKey: k('column.cropGroup') },
    ],
    filter: { param: 'cropGroupKey', labelKey: k('filter.cropGroup') },
  },
  toFormValue: (r) => ({
    fields: {
      cropGroupId: r.cropGroupId,
      code: r.code,
      name: r.name,
      scientificName: r.scientificName,
      yieldUnit: r.yieldUnit,
      baseUnit: r.baseUnit,
      citation: r.citation,
      description: r.description,
      isActive: r.status === 'active',
      growthDays: r.growthDays,
      harvestDays: r.harvestDays,
      restDays: r.restDays,
    },
    rows: { stages: r.stages.map((s) => ({ name: s.name, description: s.description })) },
  }),
};
