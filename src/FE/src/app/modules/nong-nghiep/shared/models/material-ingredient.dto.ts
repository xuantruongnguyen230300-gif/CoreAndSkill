/**
 * Dòng hoạt chất của thuốc (`ingredients[]`, card `pesticides.md` §1) và dòng thành phần của phân bón (card `fertilizers.md`
 * §1) — CÙNG hình dạng. Ba field `activeIngredient…` đọc ghép chỉ có ở response. Chỉ `services/` được import tệp này (luật F10).
 */
export interface MaterialIngredientDto {
  readonly activeIngredientId: string;
  readonly activeIngredientCode?: string;
  readonly activeIngredientName?: string;
  readonly activeIngredientIsActive?: boolean;
  /** Hàm lượng `0..1000000000`, tối đa 4 chữ số lẻ. */
  readonly content: number | null;
  /** Đơn vị hàm lượng, chữ tự do ≤ 20 ký tự (`g/l`, `%`…). */
  readonly unit: string;
  readonly isMain?: boolean;
}
