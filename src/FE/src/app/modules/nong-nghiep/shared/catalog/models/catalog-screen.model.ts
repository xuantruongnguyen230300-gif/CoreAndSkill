import type { HttpResponse } from '@angular/common/http';
import type { Type } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';
import type { Observable } from 'rxjs';

import type { PageQuery, PagedList } from '../../../../../core/http/paged.model';
import type { KhaiBaoTruong, NguonNhapTep } from '../../../../../core/nhap-tep/nhap-tep.model';
import type { CoreTone } from '../../../../../shared/components/tag/public-api';
import type { CatalogErrorResource, CatalogRecord } from '../../models/catalog.model';
import type { AttachmentKind } from '../../models/file-attachment.model';
import type { LibraryResource } from '../../models/nong-nghiep-resources';

/**
 * Cấu hình KHAI BÁO của một màn danh mục (spec màn 44, K1–K15) — khuôn dùng chung cho mười lăm danh mục, mỗi màn chỉ khai
 * cột, ô của form, bộ lọc, khối con và khoá dịch của nó. Không tệp nào ở đây biết hình dạng trên dây (chỉ `services/` biết).
 */

/** Giá trị một ô của form: chữ, số nguyên, hay cờ. */
export type CatalogScalar = string | number | boolean | null | readonly string[];

/** Một giá trị cố định của ô `select` (đơn vị…): mã trên dây và khoá dịch nhãn. */
export interface CatalogFixedOption {
  readonly value: string;
  readonly labelKey: string;
}

/**
 * Danh mục cấp dữ liệu cho ô `combobox` và bộ lọc. `materials` là nguồn ĐA HÌNH của ngân hàng giá: năm danh mục vật tư gộp một
 * danh sách, mỗi dòng mang nhóm vật tư, phân loại, đơn vị, doanh nghiệp và cờ đã có giá.
 */
export type CatalogLookup =
  | 'cropGroups'
  | 'cropSpecies'
  | 'activeIngredients'
  | 'inputSuppliers'
  | 'diseases'
  | 'pathogens'
  | 'diseaseLocations'
  | 'materials';

/** Thuộc tính của bản ghi nguồn mà giá trị ô cha được so khớp để thu hẹp danh sách (mặc định `cropGroupId`). */
export type CatalogParentField =
  'cropGroupId' | 'pathogenGroup' | 'materialGroup' | 'materialClass';

/** Giá trị của bản ghi nguồn hiện lại ở ô chỉ đọc *suy ra* (`derived`): đơn vị tính, doanh nghiệp. */
export type CatalogDerivedAttr = 'unit' | 'supplierName';

export type CatalogFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'combobox'
  | 'integer'
  | 'decimal'
  | 'checkbox'
  /** Ô chỉ đọc không phải control: chữ suy ra từ bản ghi đang chọn ở ô khác (`derive`). Không gửi lên. */
  | 'derived';

/** Chế độ mà một ô hay một khối chỉ xuất hiện (vắng = cả Thêm lẫn Sửa). */
export type CatalogFormMode = 'create' | 'edit';

/** Một ô của form — tên control trùng tên trường trên dây (trừ ô `submit: false`). */
export interface CatalogFieldDef {
  readonly key: string;
  readonly type: CatalogFieldType;
  /** Khoá dịch nhãn ô — cũng là nhãn mục hộp xem và tiêu đề cột tệp nhập (K8, K11). */
  readonly labelKey: string;
  readonly required?: boolean;
  /** `text`, `textarea`: độ dài tối đa của cột (khởi điểm, máy chủ phán quyết cuối). */
  readonly maxLength?: number;
  /** Mặc định chiếm nửa hàng (form hai cột); `full` chiếm cả hàng. */
  readonly span?: 'full' | 'half';
  /** `select`, hay `combobox` có danh sách cố định (phân loại, nước xuất xứ): các giá trị cố định. */
  readonly options?: readonly CatalogFixedOption[];
  /** `combobox` cố định phụ thuộc ô cha (phân loại vật tư theo nhóm vật tư): danh sách theo giá trị của ô cha. */
  readonly optionsByParent?: Readonly<Record<string, readonly CatalogFixedOption[]>>;
  /** `combobox`: nguồn của danh sách theo dữ liệu. */
  readonly lookup?: CatalogLookup;
  /**
   * `combobox` phụ thuộc: khoá ô cha (đổi cha thì xoá giá trị ô này — K7). Ở ô của khối dòng lặp, ô cha là ô CÙNG DÒNG
   * (đối tượng phòng trừ: nhóm cây trồng → loài cây trồng).
   */
  readonly parentKey?: string;
  /** Khoá dịch nhãn ô cha, dùng trong câu "Chọn {{truongCha}} trước.". */
  readonly parentLabelKey?: string;
  /** Thuộc tính của bản ghi nguồn so với giá trị ô cha (`lookup` có `parentKey`); mặc định `cropGroupId`. */
  readonly parentField?: CatalogParentField;
  /**
   * Ô cha CHỈ thu hẹp danh sách: ô con không khoá khi cha trống (cha trống thì liệt kê tất cả), và đổi cha không xoá ô con
   * nhiều giá trị; ô con một giá trị chỉ bị xoá khi không còn thuộc cha mới (dịch bệnh: nhóm tác nhân → tác nhân, nhóm nuôi trồng → loài).
   */
  readonly softParent?: boolean;
  /** Thu hẹp thêm danh sách theo một ô thứ hai (ngân hàng giá: phân loại thu hẹp Mã, Tên); không khoá, không xoá giá trị. */
  readonly narrowBy?: { readonly key: string; readonly field: CatalogParentField };
  /** `combobox` theo dữ liệu: chọn nhiều, control giữ `string[]` các id (loài mắc bệnh). */
  readonly multiple?: boolean;
  /** Nhãn mục của danh sách thả xuống: mặc định tên (mã làm mô tả); `code` thì mã (tên làm mô tả) — ô *Mã nguyên vật liệu*. */
  readonly optionLabel?: 'name' | 'code';
  /** `combobox` đồng bộ với ô khác cùng chọn MỘT bản ghi (Mã ↔ Tên): chọn bên này thì bên kia tự điền. */
  readonly mirrorOf?: string;
  /**
   * [Lưu và tạo mới] có giữ giá trị ô này không. Mặc định chỉ giữ ô `combobox` theo dữ liệu một giá trị; `true` giữ cả ô chọn cố
   * định làm phân loại chính (nhóm vật tư), `false` không giữ ô chọn theo dữ liệu (vật tư vừa có giá).
   */
  readonly keepOnNew?: boolean;
  /** Payload không có `name`: tên ở toast lấy từ nhãn mục đang chọn của ô này (ngân hàng giá: tên vật tư). */
  readonly toastName?: boolean;
  /** Ô chỉ đọc ở form Sửa, vẫn gửi lại giá trị cũ (ngân hàng giá: chỉ sửa đơn giá, ghi chú, hoạt động). */
  readonly readonlyInEdit?: boolean;
  /** `multiple`: tên trường mảng của bản ghi (`{ id, name, isActive }[]`) để hiện mục đã chọn dù không còn trong danh sách. */
  readonly currentItemsField?: string;
  /** Tên trường của bản ghi giữ id đang chọn khi khác khoá ô (ô *Tên* đồng bộ với `materialId`). */
  readonly currentIdField?: string;
  /** `derived`: hiện thuộc tính của bản ghi nguồn đang chọn ở ô `from`; `i18nPrefix` dịch mã (đơn vị tính). */
  readonly derive?: {
    readonly from: string;
    readonly attr: CatalogDerivedAttr;
    readonly lookup: CatalogLookup;
    readonly i18nPrefix?: string;
    /** Tên trường của bản ghi (form Sửa) dự phòng khi nguồn chưa nạp hay không còn có bản đó. */
    readonly recordField?: string;
  };
  /** Ô chỉ có ở Thêm hay chỉ ở Sửa. */
  readonly mode?: CatalogFormMode;
  /** `false`: ô chỉ để lọc ô con (nhóm của ô loài), KHÔNG gửi lên máy chủ. */
  readonly submit?: boolean;
  readonly defaultValue?: CatalogScalar;
  /** `decimal`: số chữ số lẻ tối đa (mặc định 4 — card `pesticides.md` §1). */
  readonly decimals?: number;
  /** `integer`, `decimal`: trần (máy chủ: 0..100000 ngày; 0..1000000000 hàm lượng). */
  readonly max?: number;
  /** `textarea`: hiện bộ đếm ký tự. */
  readonly counter?: boolean;
  /** `integer`, `decimal`: khoá dịch câu lỗi khi không phải số trong miền (`nongNghiep.cropSpecies.validation.days`). */
  readonly invalidKey?: string;
  /** Tên trường của bản ghi chứa chữ hiện của ô chọn khi bản ghi trỏ tới cha đã ngừng hoạt động (`cropGroupName`). */
  readonly currentLabelField?: string;
  /** Cờ hoạt động của chính cha đó (`cropGroupIsActive`). */
  readonly currentActiveField?: string;
}

/** Khối dòng lặp (K5): giai đoạn sinh trưởng, dòng sản phẩm. */
export interface CatalogRowsDef {
  /** Tên `FormArray` và tên mảng trên dây (`stages`, `items`). */
  readonly key: string;
  readonly legendKey: string;
  readonly addKey: string;
  /** Khoá dịch tên một dòng ("Giai đoạn", "Sản phẩm") dùng trong tên truy cập. */
  readonly rowNameKey: string;
  readonly min: number;
  readonly max: number;
  readonly mode?: CatalogFormMode;
  readonly fields: readonly CatalogFieldDef[];
  /** Ô không được lặp giữa hai dòng (mã sản phẩm, hoạt chất): ô `combobox` thì danh sách của dòng khác loại bỏ giá trị đã chọn. */
  readonly uniqueField?: string;
  /** Câu khi chưa có dòng nào mà khối bắt buộc (`min` ≥ 1). */
  readonly requiredKey?: string;
  /** Câu khi hai dòng lặp ô duy nhất, có `{{code}}`. */
  readonly repeatedKey?: string;
}

/** Khối tệp đính kèm (K6) — chưa có hợp đồng tải tệp nên chỉ giữ ở trình duyệt. */
export interface CatalogFilesDef {
  readonly key: string;
  readonly labelKey: string;
  readonly kind: AttachmentKind;
}

/** Một phần của form: tiêu đề (chỉ trang form có), các ô, khối dòng lặp, khối tệp. */
export interface CatalogSectionDef {
  readonly id: string;
  readonly titleKey?: string;
  readonly fields?: readonly CatalogFieldDef[];
  /** Xếp ba cột thay vì hai (phần *Thời gian sinh trưởng*). */
  readonly thirds?: boolean;
  readonly rows?: CatalogRowsDef;
  readonly files?: CatalogFilesDef;
}

/** Bộ lọc riêng của màn — thêm vào hai bộ lọc chung Nguồn dữ liệu, Trạng thái (K1). */
export interface CatalogFilterDef {
  /** Tên tham số trên dây (`cropGroupId`) — cũng là khoá trên URL. */
  readonly key: string;
  readonly labelKey: string;
  /** Nguồn theo dữ liệu; vắng thì bộ lọc là danh sách cố định (`options`, `optionsByParent`) — giá trị trên dây là MÃ. */
  readonly lookup?: CatalogLookup;
  readonly options?: readonly CatalogFixedOption[];
  /** Danh sách cố định phụ thuộc bộ lọc cha (phân loại vật tư theo nhóm vật tư). */
  readonly optionsByParent?: Readonly<Record<string, readonly CatalogFixedOption[]>>;
  /** Khoá bộ lọc cha: ô con chỉ liệt kê bản ghi thuộc cha đã chọn. */
  readonly parentKey?: string;
}

/** Một cột của lưới. `field` là tên trường của dòng; `i18nPrefix` dịch giá trị (đơn vị). */
export interface CatalogColumnDef {
  readonly key: string;
  readonly labelKey: string;
  readonly width?: string;
  readonly grow?: boolean;
  readonly sortable?: boolean;
  readonly identifier?: boolean;
  /** Tên trường của dòng làm chữ của ô; mặc định là `key`. */
  readonly field?: string;
  readonly i18nPrefix?: string | readonly string[];
  /** `source`, `status`, `tag`: ô là `core-tag`, không phải chữ. */
  readonly kind?: 'text' | 'source' | 'status' | 'tag';
  /** `tag`: tông và khoá dịch nhãn theo giá trị của `field`; giá trị trống hay không có trong bảng thì ô là "—". */
  readonly tags?: Readonly<Record<string, { readonly tone: CoreTone; readonly labelKey: string }>>;
  readonly align?: 'start' | 'end';
  /**
   * `money`: số nguyên đồng, hiện có dấu ngăn nghìn, không ký hiệu tiền (đơn vị VND đã ở tiêu đề cột). `dateTime`: ISO 8601
   * thành "giờ ngày" theo múi giờ Việt Nam ("Cập nhật lần cuối").
   */
  readonly format?: 'money' | 'dateTime';
  /** Thẻ cạnh chữ của ô khi cờ `field` của bản ghi đúng (tên vật tư kèm "Vật tư đã ngừng"). */
  readonly badge?: {
    readonly field: string;
    readonly tone: CoreTone;
    readonly labelKey: string;
  };
}

/** Một mục của hộp xem (K8). */
export interface CatalogDetailItemDef {
  readonly labelKey: string;
  /** Tên trường của bản ghi. */
  readonly field: string;
  /** Tiền tố khoá dịch của mã; nhiều tiền tố thì lấy tiền tố đầu tiên có câu dịch (mã thuộc một trong các miền). */
  readonly i18nPrefix?: string | readonly string[];
  readonly full?: boolean;
  readonly multiline?: boolean;
  /** `money`: số nguyên đồng có dấu ngăn nghìn. */
  readonly format?: 'money';
  /** Mục là một `core-tag` theo bảng này (tình trạng kiểm soát) thay cho chữ; trống thì "—". */
  readonly tags?: Readonly<Record<string, { readonly tone: CoreTone; readonly labelKey: string }>>;
}

/** Bảng con ở hộp xem (K8): giai đoạn sinh trưởng. */
export interface CatalogDetailTableDef {
  readonly titleKey: string;
  /** Tên trường mảng của bản ghi. */
  readonly rowsField: string;
  readonly captionKey: string;
  /** Cột đầu là số thứ tự (theo thứ tự thêm). */
  readonly indexLabelKey: string;
  readonly columns: readonly {
    readonly labelKey: string;
    readonly field: string;
    /** Cột là cờ: "Có" khi đúng, "—" khi sai hay trống. */
    readonly flag?: boolean;
    /** Dịch giá trị theo mã (`nongNghiep.chung.donVi`). */
    readonly i18nPrefix?: string | readonly string[];
  }[];
}

/** Một dòng "nơi dùng" của hộp "đang được dùng": tên tham số trong `messageParams` và khoá dịch của câu. */
export interface CatalogInUseDef {
  readonly param: string;
  readonly key: string;
}

/** Cột phụ và bộ lọc của hộp *Thêm từ hệ thống* (K10). */
export interface CatalogLibraryDef {
  readonly resource: LibraryResource;
  /** Tối đa hai cột phụ sau Mã · Tên: tên trong `fields` của bản mẫu và khoá dịch tiêu đề cột. */
  readonly columns: readonly {
    readonly field: string;
    readonly headerKey: string;
    readonly i18nPrefix?: string | readonly string[];
  }[];
  /**
   * Bộ lọc phân loại chính của hộp: tên tham số của card và khoá dịch nhãn ô lọc. Có `options` thì là danh sách cố định
   * (nhóm vật tư, phân loại thuốc — giá trị là MÃ); vắng thì là các nhóm cây trồng của thư viện (loài, sản phẩm, giống).
   */
  readonly filter?: {
    readonly param: string;
    readonly labelKey: string;
    readonly options?: readonly CatalogFixedOption[];
  };
}

/** Dạng hợp đồng service của tài nguyên (đã bọc `CatalogApiService`): màn chỉ biết giao diện này, không biết DTO. */
export interface CatalogRecordApi<R extends CatalogRecord> {
  list(query: PageQuery): Observable<PagedList<R>>;
  get(id: string): Observable<R>;
  create(payload: object): Observable<unknown>;
  update(id: string, payload: object): Observable<void>;
  delete(id: string): Observable<void>;
  /**
   * Chỉ ở tài nguyên đổi trạng thái bằng LỆNH RIÊNG (`PUT …/status`, quy định xử lý dịch bệnh — card `disease-regulations.md`
   * §5): `version` là token của bản ghi đang xem.
   */
  setActive?(id: string, isActive: boolean, version: string): Observable<void>;
  /** Vắng ở tài nguyên không có Xuất (doanh nghiệp vật tư đầu vào — card `input-suppliers.md`). */
  export?(query: CatalogExportQuery): Observable<HttpResponse<Blob>>;
  /** `null` ở tài nguyên không có Nhập. */
  importSource(translate: TranslateService): NguonNhapTep | null;
}

/** Phần của truy vấn danh sách mà endpoint xuất nhận lại — mọi thứ trừ `page`, `pageSize`. */
export interface CatalogExportQuery {
  readonly sortBy?: string;
  readonly sortDescending?: boolean;
  readonly searchText?: string;
  readonly filters?: Readonly<Record<string, string>>;
}

/** Cấu hình đầy đủ của một màn danh mục. */
export interface CatalogScreenDef<R extends CatalogRecord = CatalogRecord> {
  readonly resource: CatalogErrorResource;
  /** Đoạn tài nguyên của khoá dịch: `cropGroups`. */
  readonly i18n: string;
  /** Khoá dịch nhãn nhóm menu cha — đường dẫn của trang form. */
  readonly menuGroupKey: string;
  /** Token DI của service tài nguyên. */
  readonly api: Type<CatalogRecordApi<R>>;
  /** Form Thêm / Sửa là hộp hay trang riêng (K3, K4). */
  readonly formMode: 'dialog' | 'page';
  readonly dialogSize?: 'md' | 'lg';
  readonly columns: readonly CatalogColumnDef[];
  readonly sections: readonly CatalogSectionDef[];
  readonly filters: readonly CatalogFilterDef[];
  readonly detail: readonly CatalogDetailItemDef[];
  readonly detailTables?: readonly CatalogDetailTableDef[];
  readonly inUse: readonly CatalogInUseDef[];
  /** Nơi dùng là MÙA VỤ (quy định xử lý dịch bệnh): hộp nêu tên các mùa vụ từ `SeasonNames`, `SeasonCount` thay vì các số đếm của `inUse`. */
  readonly inUseSeasons?: boolean;
  /** Cột của tệp nhập; vắng = màn không có Nhập. */
  readonly importFields?: readonly KhaiBaoTruong[];
  /** Cột `sortBy` mặc định (Mã tăng dần). */
  readonly defaultSort: string;
  /** Có hộp *Thêm từ hệ thống* hay không, và cấu hình của hộp. */
  readonly library?: CatalogLibraryDef;
  /** Các danh mục màn cần nạp (nguồn cho ô chọn và bộ lọc). */
  readonly lookups: readonly CatalogLookup[];
  /** `false`: khuôn rút gọn — không bộ lọc, không dòng *Nguồn dữ liệu* ở hộp xem, không cột nguồn (doanh nghiệp vật tư). Mặc định `true`. */
  readonly hasSource?: boolean;
  /** `false`: không nút Xuất (và service không có `export`). Mặc định `true`. */
  readonly exportable?: boolean;
  /**
   * Bộ lọc BẬT SẴN (spec màn 74): tên tham số → giá trị (`{ isActive: 'true' }` = chip *Hoạt động* hiện từ đầu). Giá trị
   * mặc định không lên URL, gỡ chip thì URL mang `all` (`shared/state/default-filters.ts`).
   */
  readonly defaultFilters?: Readonly<Record<string, string>>;
  /**
   * Quyền riêng đổi trạng thái (`nong-nghiep.<tn>.update-status`): có thì dòng có menu `…` chứa *Ngừng hoạt động…* / *Kích hoạt
   * lại* và *Xoá…* thay nút xoá chỉ-icon; mục có mặt khi người dùng có CẢ quyền này. Cần `api.setActive`.
   */
  readonly statusCommand?: { readonly permission: string };
  /** Bản ghi → giá trị của form Sửa. Cú pháp phương thức để `CatalogScreenDef<CropGroup>` gán được cho `CatalogScreenDef`. */
  toFormValue(record: R): CatalogFormValue;
}

/** Giá trị của form lúc mở: ô vô hướng và dòng lặp. */
export interface CatalogFormValue {
  readonly fields: Readonly<Record<string, CatalogScalar>>;
  readonly rows: Readonly<Record<string, readonly Readonly<Record<string, CatalogScalar>>[]>>;
}
