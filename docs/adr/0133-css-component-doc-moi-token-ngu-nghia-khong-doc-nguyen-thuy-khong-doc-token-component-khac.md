---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0133 — CSS của component đọc token tầng component của chính nó và mọi token tầng ngữ nghĩa; không đọc tầng nguyên thuỷ, không đọc token tầng component của component khác

> **Trạng thái:** Đã chấp nhận (2026-11-10) · Sửa một phần bởi [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) (2026-11-11)
>
> Kiến trúc sư chốt theo lời giao của phiên chính trong đợt NXT. Người dùng duyệt cùng các mục khác ở lần duyệt cuối, trước commit duy nhất của đợt ([`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), các dòng 2026-11-10 về đợt NXT). Người dùng bác thì trạng thái thành `Đã loại bỏ`, và luật quay về câu chữ của ADR-0132 quyết định 1.

## Bối cảnh

[ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1, vế *Luật của NXT giữ nguyên*, có câu: *CSS của component chỉ đọc token tầng component của chính nó và vài token semantic toàn cục — vòng focus, chuyển động.* Câu đó chép từ tài liệu kiến trúc token của NXT — tệp `token-architecture.md` trong thư mục tài liệu thiết kế của bản chụp `nxt-2026-11-10`, mục *Luật cốt lõi*. Nó không được đo trên mã NXT.

Kiến trúc sư đo ngày 2026-11-10 trên bản chụp, phạm vi là CSS của các entry point lô gỡ PrimeNG có token tầng component trong `docs/Design/DESIGN.md` §1:

| Thứ đo | Kết quả |
| --- | --- |
| Cặp (component, token) đọc ngoài tầng component của chính nó | 201 |
| Trong đó thuộc nhóm `focus`, `motion` — phần ADR-0132 cho đọc | 52 |
| Phần còn lại | Các nhóm ngữ nghĩa `space`, `typography`, `border-width`, `radius`, `size`, `elevation`, `layout`, `z`, `color` |
| Đọc thẳng bậc nguyên thuỷ | `space-0-5`, `space-1`, `font-weight-medium` |
| Đọc token tầng component của component khác | `pagination` đọc token của `form-field` |

```bash
# Ở thư mục packages/ui của bản chụp. In: số cặp đọc ngoài tầng của chính mình, số cặp focus/motion
L="button checkbox combobox dialog drawer form-field icon menu pagination radio-group search table toast tooltip"
tot=0; fm=0; for c in $L; do o=$(grep -ohE 'var\(--nxt-[a-z0-9-]+' $c/src/*.css | sed 's/var(--nxt-//' | sort -u | grep -v "^$c-"); tot=$((tot+$(printf '%s\n' "$o" | grep -c .))); fm=$((fm+$(printf '%s\n' "$o" | grep -cE '^(focus|motion)-'))); done; echo "$tot $fm"
```

Mã NXT không theo luật trong tài liệu của chính nó. `DESIGN.md` §10 câu 6 nêu câu hỏi: siết theo câu chữ của ADR-0132 thì mỗi lượt thay phải thêm token tầng component cho từng chỗ đọc ngữ nghĩa ngoài focus và chuyển động, vào `DESIGN.md` §12.5 trước mã, rồi viết lại CSS chép về.

Hai ràng buộc đã có, không đổi:

- NXT cấm component đọc tầng nguyên thuỷ vì theme đổi ở tầng ngữ nghĩa. Đọc nguyên thuỷ là bỏ qua theme và mật độ. `DESIGN.md` §1 luật 2 đã có lệnh dò.
- Hệ token cũ của CoreAndSkill cho component đọc tầng ngữ nghĩa và tầng component của chính nó. Bảng ba tầng ở `DESIGN.md` §1 gọi tầng ngữ nghĩa là bề mặt công khai.

## Quyết định

Kiến trúc sư chốt bốn điều:

1. CSS của component được đọc token tầng component của chính nó và **mọi** token tầng ngữ nghĩa, thuộc các nhóm ở danh sách đóng của `DESIGN.md` §1. Component cha vẫn được đặt `--core-icon-size` trên phần tử của mình (`DESIGN.md` §1 luật 4); đó là ghi đè một bí danh, không phải đọc.
2. CSS của component không đọc tầng nguyên thuỷ, và không đọc token tầng component của component khác. Chỗ mã NXT vi phạm thì lượt chép đổi, theo thứ tự:
   - sang token ngữ nghĩa đúng vai;
   - không có vai nào khớp thì sang token tầng component của chính nó, khai ở `DESIGN.md` trước mã;
   - mỗi chỗ đổi ghi một hàng ở bảng *Độ lệch so với NXT* của spec.
3. Vế *CSS của component chỉ đọc token tầng component của chính nó và vài token semantic toàn cục — vòng focus, chuyển động* của ADR-0132 quyết định 1 hết hiệu lực. Hai vế còn lại của *Luật của NXT giữ nguyên* vẫn giữ: CSS của component không đọc tầng primitive; component mới chỉ đọc token mang tiền tố mới.
4. Cách viết nằm ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.6. Review canh, không dựng cổng mới ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — siết theo câu chữ của ADR-0132

**Được:**

- Dự án hạ nguồn đổi được từng khoảng cách, từng kiểu chữ của từng component bằng token riêng của component đó, không đụng component khác.
- Khớp luật trong tài liệu NXT.

**Mất:**

- Khoảng một trăm rưỡi token tầng component phải thêm vào `DESIGN.md` §12.5 trước mã — hiệu của hai số đo ở *Bối cảnh*.
- CSS chép về phải viết lại phần lớn các dòng `var()`.
- Mỗi lần chép lại có chủ đích (ADR-0131 quyết định 8), bản so khác biệt với NXT ngập dòng đổi tên token.
- `DESIGN.md` vốn đã là tệp lớn nhất khu Design lại phình thêm.

**Vì sao loại:** chi phí trả ở mọi lượt thay. Lợi ích — ghi đè theo từng component — hôm nay chưa ai cần: chưa dự án hạ nguồn nào tồn tại.

### Phương án B — chép nguyên văn NXT, kể cả chỗ đọc nguyên thuỷ và chỗ đọc token component khác

**Được:** không lệch NXT dòng nào; chép lại so khác biệt sạch nhất.

**Mất:**

- Chỗ đọc nguyên thuỷ bỏ qua theme và mật độ.
- `pagination` bị ghép cứng vào `form-field`: đổi token của `form-field` thì `pagination` đổi theo mà không ai biết.

**Vì sao loại:** hai lỗi đó là lỗi thật. Chúng chỉ ở vài chỗ, nên sửa lúc chép rất rẻ.

### Phương án C — chỉ mở một phần tầng ngữ nghĩa, chẳng hạn buộc màu đi qua tầng component

**Được:** màu — thứ dự án hạ nguồn hay đổi nhất — ghi đè được theo từng component.

**Mất:**

- Luật tách theo nhóm, nên người viết và người review phải nhớ nhóm nào được đọc.
- Phần lớn component của lô đọc nhóm `color` ở tầng ngữ nghĩa, nên phần viết lại vẫn lớn.

**Vì sao loại:** chưa có nhu cầu ghi đè màu theo component. Khi có, thêm token tầng component cho đúng chỗ đó — đảo được từng chỗ, không cần chọn trước cho cả hệ.

## Hệ quả

### Tích cực

- CSS chép từ NXT giữ gần nguyên văn. Chép lại so được khác biệt.
- `DESIGN.md` §12.5 chỉ chứa token tầng component NXT đã có, cộng chỗ đổi của điều 2.
- Hai lỗi thật của mã NXT — đọc nguyên thuỷ, đọc token component khác — bị sửa và ghi lại ở bảng độ lệch.

### Tiêu cực

- Dự án hạ nguồn muốn đổi khoảng cách hay kiểu chữ của **một** component chỉ có hai đường:
  - ghi đè token ngữ nghĩa, làm đổi mọi component đọc token đó;
  - thêm token tầng component, tức là sửa Core.
- Luật của CoreAndSkill lệch câu chữ tài liệu NXT. Người đọc tài liệu NXT sẽ thấy hai bên nói khác nhau.
- Không cổng nào canh điều 2 phần token component khác: review phải tự đọc từng `var(--core-…)`. Phần đọc nguyên thuỷ có lệnh dò ở `DESIGN.md` §1 luật 2.

**Dấu hiệu quyết định này bắt đầu sai:**

- dự án hạ nguồn đầu tiên cần ghi đè một nhóm ngữ nghĩa cho riêng một component;
- hoặc lần thứ hai một token ngữ nghĩa bị đổi để sửa một component mà làm lệch component khác.

Khi đó xét phương án C cho đúng nhóm đó.

**Rút lui:** viết ADR mới. Thêm token tầng component cho nhóm cần, rồi đổi các `var()` của component đó — từng nhóm, từng component, không phải đổi cả hệ một lần. Trước commit duy nhất của đợt NXT, rút lui là đổi trạng thái ADR này thành `Đã loại bỏ` rồi viết token tầng component cho mọi chỗ đọc ngoài focus và chuyển động.

## Liên quan

- [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1 — phần bị sửa.
- [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 7, 8 — chép rồi tách, chép lại có chủ đích.
- [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 16 — component mới chỉ đọc token mang tiền tố mới.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) §1 luật 2, 3, 4; §10 câu 6.
- [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.6 — cách viết.
