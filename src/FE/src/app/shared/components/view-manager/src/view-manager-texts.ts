import type { CoreViews } from './views';

/** Mọi chuỗi của chế độ xem; `{{ten}}` được thay bằng tên chế độ xem. Chuỗi vắng lấy từ khoá dịch (`CORE_VIEW_MANAGER_KEYS`). */
export interface CoreViewManagerTexts {
  /** Hidden prefix of the button's name: "Chế độ xem: Tiêu chuẩn". */
  trigger: string;
  /** Shown after the name when the screen differs from the saved view. */
  modified: string;
  menu: string;
  defaultMark: string;
  save: string;
  /** Hidden reason added to "Lưu" when it cannot be used on a standard view. */
  saveStandardReason: string;
  /** Hidden reason added to "Lưu" when nothing changed. */
  saveUnchangedReason: string;
  saveAs: string;
  manage: string;
  saveTitle: string;
  saveDescription: string;
  nameLabel: string;
  nameHint: string;
  makeDefault: string;
  nameRequired: string;
  nameTaken: string;
  manageTitle: string;
  manageDescription: string;
  manageCaption: string;
  columnDefault: string;
  columnName: string;
  columnActions: string;
  standardTag: string;
  setDefault: string;
  rename: string;
  remove: string;
  cancel: string;
  confirm: string;
  applied: string;
  saved: string;
  managed: string;
  failed: string;
}

/** Khoá dịch của từng chuỗi (ViewManager.md, mục Khoá i18n). `cancel` đọc `chung.huy`, `confirm` đọc `chung.luu`. */
export const CORE_VIEW_MANAGER_KEYS: Record<keyof CoreViewManagerTexts, string> = {
  trigger: 'chung.cheDoXem.nut',
  modified: 'chung.cheDoXem.daSua',
  menu: 'chung.cheDoXem.nhom',
  defaultMark: 'chung.cheDoXem.macDinh',
  save: 'chung.cheDoXem.luu',
  saveStandardReason: 'chung.cheDoXem.luuLyDoChuan',
  saveUnchangedReason: 'chung.cheDoXem.luuLyDoChuaSua',
  saveAs: 'chung.cheDoXem.luuThanh',
  manage: 'chung.cheDoXem.quanLy',
  saveTitle: 'chung.cheDoXem.luuTieuDe',
  saveDescription: 'chung.cheDoXem.luuMoTa',
  nameLabel: 'chung.cheDoXem.nhanTen',
  nameHint: 'chung.cheDoXem.goiYTen',
  makeDefault: 'chung.cheDoXem.datMacDinh',
  nameRequired: 'chung.cheDoXem.tenTrong',
  nameTaken: 'chung.cheDoXem.tenTrung',
  manageTitle: 'chung.cheDoXem.quanLyTieuDe',
  manageDescription: 'chung.cheDoXem.quanLyMoTa',
  manageCaption: 'chung.cheDoXem.quanLyBang',
  columnDefault: 'chung.cheDoXem.cotMacDinh',
  columnName: 'chung.cheDoXem.cotTen',
  columnActions: 'chung.cheDoXem.cotThaoTac',
  standardTag: 'chung.cheDoXem.nhanChuan',
  setDefault: 'chung.cheDoXem.datMacDinhTen',
  rename: 'chung.cheDoXem.doiTen',
  remove: 'chung.cheDoXem.xoa',
  cancel: 'chung.huy',
  confirm: 'chung.luu',
  applied: 'chung.cheDoXem.dangXem',
  saved: 'chung.cheDoXem.daLuu',
  managed: 'chung.cheDoXem.daCapNhat',
  failed: 'chung.cheDoXem.khongLuuDuoc',
};

export const fill = (text: string, name: string) => text.replace(/{{ten}}/g, name);
export const NAME_MAX = 60;

/** Dữ liệu truyền vào hai hộp thoại của chế độ xem. */
export interface DialogData {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  views: CoreViews<any>;
  texts: CoreViewManagerTexts;
}
