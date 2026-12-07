/** Hình dạng TRÊN DÂY của danh mục Phân loại sản phẩm — chỉ `services/` biết (card `produce-classifications.md` §1–§5). */
export interface ClassificationNodeDto {
  readonly id: string;
  readonly parentId: string | null;
  readonly parentName: string | null;
  readonly level: number;
  readonly name: string;
  readonly isActive: boolean;
  readonly sortOrder: number;
  readonly isLeaf: boolean;
  readonly inUse: boolean;
  readonly version: string;
}

export interface ClassificationListDto {
  readonly items: readonly ClassificationNodeDto[];
}

/** Thân Thêm nút (§3). */
export interface ClassificationCreatePayload {
  readonly parentId: string | null;
  readonly name: string;
  readonly isActive: boolean;
}

/** Thân Sửa nút (§4): không đổi cha. */
export interface ClassificationUpdatePayload {
  readonly name: string;
  readonly isActive: boolean;
  readonly sortOrder?: number;
  readonly version: string;
}
