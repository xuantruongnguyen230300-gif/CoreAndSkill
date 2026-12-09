---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0173 — Nhánh dự án `projects/trung-tam-day-them/dev` chạy chuyển động mức Rõ: trần 350 ms một chuyển động, 700 ms một lần dựng màn; ngoài `transform`, `opacity` chỉ cho chuyển màu trên control và mục danh sách cùng hai ngoại lệ bố cục có tên, hàng và ô lưới vẫn tức thì; chiều ra giữ phần tử bằng `animate.leave` của `@angular/core` khi CDK đóng bằng `detach()`, bằng lớp đang ra khi CDK Dialog đóng bằng `dispose()`; chuyển trang chỉ chiều vào bằng CSS lúc dựng màn, không View Transitions; đo trên màn thật, GPU, CPU 4× theo ngưỡng của ADR-0146, nền không đạt thì so chênh có/tắt, chỗ vượt thì giảm đúng chỗ đó

> **Trạng thái:** Đã chấp nhận (2026-11-26) · Bổ sung bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Tên tệp giữ chữ `view-transitions-goc` của bản đầu:** đổi tên là việc người dùng chốt, như ADR-0171 — tiêu đề trên mới là quyết định đang có hiệu lực.
>
> **Sửa tại chỗ cùng ngày, trước dòng mã đầu tiên theo ADR này:** người dùng trả lời ba câu của bản đầu — giảm chuyển động, luật web LW15, lượt thử tay —, cả ba theo phương án khuyên. Quyết định 6, 12, 13, thêm quyết định 14 và các mục kéo theo sửa theo; mục *Câu chờ người dùng* của bản đầu gỡ, câu có điều kiện về cú bấm trong lúc chuyển cảnh dời vào quyết định 10.
>
> **Sửa tại chỗ lần hai, cùng ngày, trước dòng mã đầu tiên:** lúc ghi mức Rõ vào `DESIGN.md`, `design-expert` thấy quyết định 2 chưa cho núm `Segmented`, `Tabs` dùng đường cong nảy, trong khi bản xem trước người dùng chọn có điều đó. Phiên chính coi đây là lựa chọn của người dùng; quyết định 2 vế *đường cong nảy* sửa theo. Quyết định 8 mục 2 nói rõ thêm cách đọc *một vai một token* cho đường cong.
>
> **Sửa tại chỗ lần ba, cùng ngày, sau lượt đo cổng trên mã đã thi công:** khác hai lần trên, mã đã có. Lần sửa chỉ đi theo đường ADR đã viết sẵn — thang giảm của quyết định 9, phương án F làm đích lùi của chuyển trang —, cộng cách đo của quyết định 9; cùng khuôn ADR-0171 sửa tại chỗ lần ba sau phép đo. Người dùng chốt hai điều: giảm có chọn lọc rồi đo lại trên màn thật, không lùi cả mức; chuyển trang lùi về phương án F. Kiến trúc sư sửa cách đo của quyết định 9: đo trên màn thật, và cách phân định *vượt* khi nền cũng không đạt. Quyết định 2, 5, 6, 9, 10, mục *Dấu hiệu*, *Tiêu cực*, bảng chuyển tiếp sửa theo. Số đo và từng chỗ giảm: các dòng 2026-11-26 *Giảm …* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Sửa tại chỗ lần bốn, cùng ngày, sau lượt đo lại trên màn thật:** người dùng chốt giảm thêm ba chỗ; kiến trúc sư thêm vào quyết định 9 mục 4 quy tắc kết luận qua ba lần chạy, và ghi trạng thái hai ô chưa có màn thật cùng cách đọc ô toast. Quyết định 2, 9 mục 3, 4, 7, mục *Tiêu cực*, bảng chuyển tiếp sửa theo.
>
> **Sửa tại chỗ lần năm, cùng ngày:** người dùng yêu cầu phép đo không hiện cửa sổ, không giành focus; `test-engineer` đổi cách chạy sang không giao diện có GPU, kèm bằng chứng. Quyết định 9 mục 3 ghi cách chạy đó và điều kiện không chạy song song với lượt test nặng; mục 7 ghi kết quả đo lại lần hai. Bảng ADR cũ, bảng chuyển tiếp sửa theo.

## Bối cảnh

### Người dùng chốt ngày 2026-11-26

- Component *quá cứng, không mượt*.
- Người dùng bấm thử bản xem trước chuyển động — thư mục preview ngoài git, dựng từ component thật, ba mức Nhẹ, Vừa, Rõ — rồi **chọn mức Rõ**, bảo áp cho repo, lên kế hoạch đầy đủ và đồng bộ.
- **Cổng hiệu năng:** sau thi công, đo lại trên app thật ở CPU chậm 4× theo ngân sách của [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md). **Chỗ nào vượt thì giảm nhẹ chính chỗ đó** — bớt hàng hiện lần lượt, rút thời lượng, hay tắt hoạt cảnh menu bên —, giữ đúng mức Rõ ở chỗ khác, báo lại chỗ đã giảm.
- Có vấn đề thì hỏi người dùng, không tự quyết.
- Cùng ngày, người dùng trả lời ba câu của bản đầu ADR này:

  | Câu | Người dùng chốt |
  | --- | --- |
  | Khi bật giảm chuyển động | Chỉ còn mờ 100 ms, như bản Rõ; F63 thêm dấu miễn, ADR-0124 tạm hoãn một phần |
  | Rê nút, rê mục danh sách, núm đi ngược HIG `motion` | Người dùng viết *Sửa luật trong lượt này*; phiên chính hiểu là ghi thành luật web LW15 ngay, giữ mức Rõ ở ba chỗ đó |
  | Lượt thử tay trên máy văn phòng yếu của ADR-0171 | Thêm bốn bước chuyển động |

- Quyết định chỉ áp trên nhánh dự án, không gộp `main` — như [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md), [ADR-0172](0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md).

### Mức Rõ là gì

Bản xem trước là đầu vào một lần, như bậc 4 ở [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §5: giá trị chép vào bảng token rồi bản xem trước thôi là nguồn. Mức Rõ là mức Vừa với thời lượng nhân 1,4, độ phóng 0,85, đường cong nảy rõ hơn, thêm hai chỗ — menu bên, skeleton → nội dung. Tóm theo chỗ:

| Chỗ | Mức Rõ |
| --- | --- |
| Lớp nổi neo | Vào: phóng từ 0,85 cộng trượt theo phía neo, đường cong nảy. Ra: thu 0,96 cộng mờ |
| Hộp thoại | Vào: phóng từ 0,85 cộng trượt; nền che mờ. Ra: thu 0,96 cộng mờ |
| Toast | Trượt ngang từ phải; các toast còn lại dồn chỗ bằng FLIP |
| Nút | Rê: nổi lên một chút, bóng hiện bằng `opacity` của lớp giả, chuyển màu. Nhấn: thu 0,96 rồi nảy về |
| Thẻ bấm được | Rê: nổi lên, bóng hiện bằng `opacity` của lớp giả |
| Mục danh sách — mục menu, mục ô chọn, mục thanh bên | Đổi nền mượt hai chiều |
| Núm `Segmented`, `Tabs` | Một núm chung trượt tới mục chọn |
| Nhóm menu bên, vùng *Xem chi tiết* | Giãn chiều cao bằng `grid-template-rows` 0fr → 1fr |
| Lưới | Lần đầu hiện: các hàng hiện lần lượt, tối đa mười hàng |
| Chuyển trang | Trang cũ mờ ra, trang mới mờ vào cộng trượt; các khối của trang mới hiện lần lượt |
| Menu bên | Thu, mở có hoạt cảnh bề rộng |
| Skeleton → nội dung | Mờ chéo |
| Giảm chuyển động | Chỉ còn mờ 100 ms — không phóng, trượt, nảy, trễ lần lượt |

Thời lượng dài nhất của mức Rõ là 350 ms — núm và menu bên. Chuỗi lần lượt dài nhất xong khoảng 670 ms: mười phần tử, bước 40 ms, cộng thời lượng của phần tử cuối. Giá trị từng chỗ do `design-expert` chép vào `DESIGN.md` §12 theo quyết định 8; ADR này không chép.

Chính bản xem trước tự ghi những chỗ mức Vừa, Rõ vượt luật `DESIGN.md` §7 hôm nay: thời lượng quá trần 150 ms; phóng, trượt, nảy ngoài bảng §7; chuyển màu khi rê; hoạt cảnh chiều cao; hoạt cảnh bề rộng menu bên.

### Cái gì đổi so với lập luận cũ

- **Trần 150 ms, chỉ `transform` và `opacity`** — [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 9, `DESIGN.md` §7. Lẽ của nó là hiệu năng: chuyển động trên thuộc tính bố cục tốn khung hình. Lẽ đó vẫn đúng, nên ADR này không bỏ ngân sách mà đo nó (quyết định 9). Cái đổi là người dùng chọn một cảm giác mà luật cũ không cho phép, sau khi đã thấy nó trên component thật.
- **Đổi màu khi rê tức thì, menu bên đổi bề rộng tức thì** — [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 6, 8. Hai điều đó người dùng duyệt ngày 2026-11-13 theo khối chú thích của prototype. Người dùng nay chọn khác, trên nhánh.
- **Lớp nổi neo bung tức thì, thu tức thì** — `DESIGN.md` §7, đã duyệt theo bản xem trước 2026-11-13. [ADR-0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md) chỉ chốt **chỗ** quyết nhịp, không chốt giá trị: chính nó ghi *không giá trị nào đổi*. Nhịp mới vẫn đặt một chỗ ở §7, nên ADR-0127 không bị chạm.
- **HIG không cấp giá trị.** Theo lần đọc 2026-11-25 phiên chính chuyển lại — trang của developer.apple.com, dạng JSON:
  - `menus`, `popovers`, `sheets`, `segmented-controls`, `tab-views` không mô tả hoạt cảnh xuất hiện;
  - `motion`: có mục đích, ngắn, không thêm chuyển động cho tương tác lặp lại thường xuyên, người dùng huỷ được;
  - `accessibility`: khi bật Reduce Motion thì thay dịch chuyển, phóng bằng mờ, tránh làm nhoè;
  - `popovers`: hoạt cảnh khi đổi kích thước.

  Mọi giá trị ở đây là *suy diễn*, quyết định riêng của Core trên nhánh. Rê chuột, mục danh sách, núm của mức Rõ đi ngược câu *không thêm chuyển động cho tương tác lặp lại thường xuyên* — người dùng chốt ghi thành luật web LW15, quyết định 13.

### Đọc hiện trạng ngày 2026-11-26

| Đo gì | Kết quả |
| --- | --- |
| Luật chuyển động hôm nay | `docs/Design/DESIGN.md:309` — trần 120–150 ms, chỉ `transform`, `opacity`; `docs/Design/DESIGN.md:314` — rê tức thì; `docs/Design/DESIGN.md:322` — menu bên tức thì; `docs/Design/DESIGN.md:327` — lớp nổi neo bung, thu tức thì; `docs/Design/DESIGN.md:335` — giảm chuyển động: mọi bậc về 0 |
| Token chuyển động | Bậc theo tốc độ — `instant`, `fast`, `normal` — cộng `loop`, `pulse`, `delay-tooltip`, ba đường cong từ khoá, `scale-pressed`: `docs/Design/DESIGN.md:923` tới `docs/Design/DESIGN.md:933` |
| Bộ sinh chỉ nhận ba từ khoá đường cong | `docs/Design/DESIGN.md:442`; `scripts/sinh-token.mjs`, chuỗi `v === "ease-in-out"` |
| Bộ sinh đã có token anh em cho giảm chuyển động | `scripts/sinh-token.mjs`, chuỗi `const BAC_CHAM`; đầu ra `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-duration-loop: var(--core-duration-1200);` |
| Khối giảm chuyển động toàn cục (F63) | `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *),` — ép thời lượng về `0.01ms` bằng `!important`, phủ cả CSS mà CDK chèn lúc chạy |
| Nút chỉ chuyển tiếp lúc nhấn | `src/FE/src/app/shared/components/button/src/button.scss`, chuỗi `transition-property: transform, opacity;` |
| P1 — toast trượt dù spec nói chỉ mờ | Mã: `src/FE/src/app/shared/components/toast-host/toast.component.scss`, chuỗi `transform: translateY(var(--core-space-gap-lg));`. Spec: `docs/Design/Components/Toast.md:126` |
| P2 — nền che có thể bị hai nhịp cùng lái | Core chỉ thêm keyframe: `src/FE/src/app/shared/components/dialog/src/dialog.scss`, chuỗi `animation: core-dialog-in var(--core-motion-duration-fast)`. CSS cấu trúc của `@angular/cdk` 21.2.14, tệp `_overlay-module-chunk.mjs`, chuỗi `transition: opacity 400ms cubic-bezier(0.25, 0.8, 0.25, 1);`. Chưa chạy màn thật để xem |
| CDK có hai đường đóng | Tệp `_overlay-module-chunk.mjs`: `dispose()` gỡ host ngay — chuỗi `this._host?.remove();`; `detach()` chờ pane rỗng rồi mới gỡ host — chuỗi `_detachContentWhenEmpty()`. Tệp `dialog.mjs`: `DialogRef.close()` gọi thẳng `this.overlayRef.dispose();`. Tệp `menu.mjs`: menu CDK đóng bằng `this.overlayRef.detach();` |
| Lớp nổi của Core theo đường đóng | **`detach()`:** menu CDK; `src/FE/src/app/shared/components/combobox/src/combobox.ts`, chuỗi `this.overlayRef?.detach();`; `src/FE/src/app/shared/components/tooltip/src/tooltip.ts`, chuỗi `this.overlayRef.detach();`. **`dispose()`:** `src/FE/src/app/shared/components/popover/src/popover.ts`, chuỗi `ref.dispose();`; `src/FE/src/app/shared/components/filter/src/filter-chips.ts`, cùng chuỗi; `src/FE/src/app/shared/components/filter/src/filter.ts`, chuỗi `this.ref?.dispose()`. **CDK Dialog:** hộp thoại qua `src/FE/src/app/shared/components/dialog-host/overlay-stack.service.ts`, chuỗi `closePredicate: (ketQua: unknown) =>`; bảng chọn ngày `src/FE/src/app/shared/components/date-picker/src/date-picker.ts`, chuỗi `private readonly dialog = inject(Dialog);` |
| `animate.leave` | Thuộc `@angular/core` 21.2.26, không thuộc gói `@angular/animations` mà F64 cấm — `npm ls @angular/animations` rỗng theo F64. Kiểu khai `@publicApi 20.2`. Thân lệnh `ɵɵanimateLeave` gắn lớp CSS, nghe `animationend`, `transitionend`, dự phòng bằng hẹn giờ theo hoạt cảnh dài nhất. TestBed có tuỳ chọn `animationsEnabled`, mặc định `false` |
| Toast đã có chiều ra chờ thời lượng | `src/FE/src/app/shared/components/toast-host/toast.component.ts`, chuỗi `msLonNhat(kieu.transitionDuration)` |
| Cấu hình router | `src/FE/src/app/app.config.ts`, chuỗi `provideRouter(routes),`. Tệp là composition root, không nằm trong khối `core-paths` (`docs/kien-truc-core-module.md:219`). `@angular/router` 21.2.26 có `withViewTransitions` với `skipInitialTransition` và móc `onViewTransitionCreated` nhận `transition`, `from`, `to`; trình duyệt không có `startViewTransition` thì router điều hướng không chuyển cảnh |
| Kho danh sách điều hướng mỗi lần đổi trang lưới | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `queryParamsHandling: 'merge',` |
| Lưới giao diện chạy dưới giảm chuyển động | `src/FE/playwright.config.ts`, chuỗi `reducedMotion: 'reduce',`. Hàm chờ: `src/FE/e2e/ha-tang/lop-a/chung.ts`, chuỗi `export async function choTrangYen(` — chờ mọi `document.getAnimations()` không lặp vô hạn |
| Spec unit chạy trên Chromium thật | `src/FE/angular.json`, chuỗi `"ChromiumHeadless"` — hoạt cảnh CSS chạy thật trong spec |
| Bộ đo có sẵn | `src/FE/playwright.hieu-nang.config.ts` — F82, không giao diện. `src/FE/playwright.do-kinh.config.ts` — chạy GPU, cùng hàm đếm khung rơi ở luồng kết hợp `src/FE/e2e/hieu-nang/the.do-kinh.ts`, chuỗi `export function demKhungKetHop(` |
| F82 lần ghi cuối | `docs/RULES-FE.md:96` — lượt 2026-11-26 trên mã trước thi công, bốn ô đạt: DOM 2.578 phần tử; đổi trang cỡ 100, CPU 4× trung vị 470,3 ms; bố cục lệch 0 px; cuộn bánh xe đạt ở các ô cổng, hai ô chỉ ghi ở CPU 4× rơi khung. Ca đo sửa trước lượt đó, chỉ ở tệp test — chi tiết ở `docs/wiki-core/fe/ly-do/RULES-FE.md:22`. Đây là số nền F82 của quyết định 9 mục 1. CI chưa chạy |
| Số nền phép đo kính | Lượt 2026-11-26 của `test-engineer` trên mã trước thi công, `src/FE/playwright.do-kinh.config.ts` chế độ `gpu` — Intel UHD Graphics 630 qua ANGLE, D3D11. Cách đọc của ADR-0171 quyết định 4: khung rơi ở luồng kết hợp chỉ tính `STATE_DROPPED` cộng trạng thái lạ; trung vị ba lượt; cửa sổ 180 khung, tối đa 3 khung rơi. Cả năm ca xanh, bốn ô đạt — trung vị 16,7 ms, p95 16,8 ms ở mọi ô; khung rơi `requestAnimationFrame` / luồng kết hợp: kính CPU 1× 0 / 0, kính CPU 4× 0 / 0, giảm trong suốt CPU 1× 0 / 0, giảm trong suốt CPU 4× 1 / 1. Chỉ tham khảo: `STATE_PRESENTED_PARTIAL` ở kính CPU 4× là 3 trên 170. Một lượt đối chứng không ghi vết ở kính CPU 1× ra 8 khung rơi; lượt đó không vào kết luận, nhưng cho thấy một lượt đơn lẻ có thể vượt trần vì nhiễu — lý do quyết định 9 lấy trung vị ba lượt. Tệp số đầy đủ nằm ngoài repo. CI chưa chạy |
| Sàn trình duyệt | `src/FE/.browserslistrc`, chuỗi `Safari >= 16.4` |

### Lượt đo cổng sau thi công, ngày 2026-11-26

`test-engineer` đo trên mã đã thi công bốn lượt, theo quyết định 9 bản trước lần sửa thứ ba: trang trưng bày, GPU Intel UHD 630 qua ANGLE D3D11, CPU 4×, mỗi ô chạy khi bật và khi tắt chuyển động. Tệp số đầy đủ nằm ngoài repo. Số dưới đây theo thứ tự trung vị · p95 · khung rơi `requestAnimationFrame` · khung rơi luồng kết hợp, trung vị các lượt.

| Thấy gì | Số |
| --- | --- |
| **Ngưỡng tuyệt đối không phân định được** | Không ô nào đạt ba ngưỡng của ADR-0146 quyết định 4, kể cả khi tắt chuyển động: trang trưng bày quá nặng ở CPU 4×. Mục 4 bản cũ của quyết định 9 viết *tắt chuyển động đạt, hay tốt hơn quá 20 %* mà không nói chỉ số nào, trên nền nào — câu đó tính vượt cả những chênh do nhiễu |
| **Sáu trên mười một ô nặng lên rõ khi bật** — tám ô con, vì ô 6 và ô 9 mỗi ô tách hai; theo tổng hợp của `test-engineer`, chênh hơn 20 % ở một chỉ số | Menu bên: 88,4 · 158,6 · 152 · 58, tắt 17,7 · 36,1 · 42 · 39. Núm `Segmented`: 33,5 · 66,7 · 111 · 24, tắt 16,7 · 16,8 · 9 · 15. Núm `Tabs`: 16,7 · 33,5 · 57 · 0, tắt 16,7 · 16,8 · 5 · 11. Rê nút: 34,5 · 69,9 · 91 · 0, tắt 17,8 · 53,2 · 67 · 0. Rê thẻ bấm được: 16,8 · 50,1 · 70 · 0, tắt 16,7 · 33,3 · 12 · 22. Nhóm menu bên: 18,1 · 36,2 · 66 · 17, tắt 17,6 · 18,2 · 12 · 9. Toast, sát ngưỡng: 18 · 45,3 · 53 · 27, tắt 17,6 · 34,9 · 24 · 15. Chuyển trang: 17,7 · 157,5 · 85 · 62, tắt 17,7 · 88,3 · 66 · 66; bấm tới khung vẽ kế thêm 32 ms |
| **Ba ô không nặng lên** | Menu, hộp thoại trên màn có thẻ kính, skeleton → nội dung. Lưới hiện lần đầu và cuộn với con trỏ trên cột hành động nặng ngang hay nhẹ hơn khi tắt |
| **Cú bấm bị nuốt** | View Transitions nuốt cú bấm trong khoảng 250–450 ms sau đổi màn: cú bấm thật vào liên kết menu bên có đích là `html`, không điều hướng — 3 trên 3 lần ở 450 ms, CPU 4×; 3 trên 3 lần ở 250 ms, CPU 1× |
| **Đo thử từng bậc của thang** | Menu bên bậc 2 — bề rộng đổi một lần, cây menu mới mờ vào: 16,7 · 33,3 · 28 · 31, hết nặng hơn nền. Bậc 1 — mức Vừa: rê nút 16,7 · 33,5 · 44 · 6; núm `Segmented` 33,3 · 50,1 · 79 · 27; núm `Tabs` 16,7 · 33,4 · 41 · 0; rê thẻ 16,7 · 50 · 54 · 0; nhóm menu 16,7 · 33,4 · 39 · 14. Toast chưa đo thử. Tắt riêng một chỗ — bậc 3 — vẫn để nhiều ô nặng hơn khi tắt toàn bộ: nhóm menu 3 · 16, `Tabs` 13 · 0 khung rơi. Nền *tắt toàn bộ* lẫn cả chi phí của chỗ khác |
| **Không hồi quy** | F82 bốn ô đạt, đổi trang cỡ 100 ở CPU 4× trung vị 394 ms. Phép đo kính đạt |

Người dùng chốt cùng ngày: theo đúng dấu hiệu *bắt giảm quá nửa số ô* của mục *Dấu hiệu*, xem lại mức và chọn giảm có chọn lọc rồi đo lại trên màn thật, không lùi cả mức; chuyển trang lùi về phương án F.

### Lượt đo lại trên màn thật, ngày 2026-11-26

`test-engineer` đo trên mã theo phương án F và các chỗ đã giảm, theo quyết định 9 mục 3, 4 sau lần sửa thứ ba: màn thật, nền tắt riêng từng chỗ. Ba lần chạy độc lập của cả bộ đo, mỗi lần ba lượt bật và ba lượt nền xen kẽ. Cùng máy, cùng cách chạy GPU, CPU 4×; số cùng thứ tự với lượt trước.

| Thấy gì | Số |
| --- | --- |
| **Ca chuyển trang theo phương án F đạt** — quyết định 10 | Cú bấm ngay sau đổi màn tới được màn mới 3 trên 3 lần ở các mốc 250, 450, 650 ms, CPU 1× và 4×. Khối chèn sau không chạy lại; lần tải đầu chỉ trượt; điều hướng chỉ đổi query không chạy gì. Bấm tới khung vẽ kế khi bật thấp hơn nền ở cả ba lần chạy: chênh −16, −8, −40 ms |
| **F82 đạt bốn ô** | Đổi trang cỡ 100, CPU 4×: 529 và 585 ms, dưới ngưỡng 700 ms của ADR-0151. Ô cuộn cỡ 20, CPU 4× đỏ một lần, xanh lần chạy sau |
| **Kết luận đổi giữa các lần chạy** | Lần chạy thứ ba: bảy trên mười bốn ô con vượt theo mục 4. Qua ba lần chạy, chỉ hai ô vượt cả ba lần: ô 5 nhóm menu bên trên *Người dùng* — 16,7 · 50,1 · 50 · 19, nền 16,7 · 16,8 · 4 · 16; ô 7 lưới hiện lần đầu trên *Học sinh* — 50,6 · 1001 · 188 · 97, nền 16,8 · 917,6 · 178 · 106. Vượt hai trên ba lần: ô 4 menu bên, ô 6a `Segmented`, ô 8 chuyển trang, ô 10 cuộn trên cả hai màn, ô 11 skeleton → nội dung. Ô 9a rê dải nút vượt cả hai lần nó chạy. Các ô còn lại mọi lần đều là *chi phí ở màn* |
| **Ô chưa có màn thật** | Ô 6b `Tabs`, ô 9b thẻ bấm được: chưa màn thật nào dùng, nên chưa phải ô đo theo mục 3 |
| **Nền nhiễu ở ô 3** | Toast đo qua luồng xoá có hộp xác nhận trên *Học sinh*: nền 16,7 · 300,3 · 131 · 67, nặng vì hộp thoại và lưới chứ không vì toast; cả ba lần chạy là *chi phí ở màn* |

Người dùng chốt cùng ngày: giảm ba chỗ — ô 5, ô 7, ô 10 —, giữ nguyên khối chuyển trang lần lượt, núm `Segmented`, rê dải nút, quyết sau lượt thử tay trên máy yếu.

### Chạy ẩn, đo lại lần hai, ngày 2026-11-26

Người dùng yêu cầu phép đo không hiện cửa sổ, không giành focus: khi đo có cửa sổ, họ không làm việc được trên máy. `test-engineer` đổi `src/FE/playwright.do-kinh.config.ts` sang Chrome thật — chuỗi `channel: 'chrome',` —, không giao diện chế độ mới, cờ `--use-angle=d3d11`, `--enable-gpu`, `--ignore-gpu-blocklist`; một trình duyệt, một trang dùng chung cho mỗi worker — `src/FE/e2e/hieu-nang/mot-cua-so.ts`.

| Thấy gì | Số |
| --- | --- |
| **Chạy ẩn vẫn vẽ bằng GPU** | `SystemInfo.getInfo` của chính phiên đo: `gpu_compositing: enabled`, `rasterization: enabled`, bộ vẽ ANGLE Intel UHD 630 Direct3D11, không phải SwiftShader. Ô kính CPU 1× chạy ẩn ba lần: 16,7 · 16,8 · 0 · 0; 16,7 · 16,8 · 0 · 0; 16,7 · 16,8 · 1 · 1 — khớp số nền, luồng kết hợp vẫn đếm được khoảng 160 khung |
| **Không cửa sổ** | `EnumWindows` trong lúc chạy không thấy cửa sổ nào hiện |
| **Phép đo kính chạy ẩn đạt** | Ba ô đạt mọi lần. Ô giảm trong suốt CPU 4× có một lần 2,2 % khung rơi, quá trần 2 %; chạy lại 1,1 % và 0,6 % — trung vị các lần 1,1 %, đạt theo cách đọc người dùng chốt cho kính (ADR-0171 quyết định 4), và không vượt cả ba lần theo quyết định 9 mục 4 |
| **Đo lại lần hai trên màn thật, ba lần chạy** | Ô 5 nhóm menu bên ở bậc 2 vượt cả ba lần: hai lần còn số cho khung rơi `requestAnimationFrame` 18 và 20 so nền 5 và 7, luồng kết hợp 25 và 29 so nền 18 và 21; trung vị 16,7 ms, p95 33,4 ms so nền 16,8 ms. Ô 10 trên *Người dùng* vượt cả ba lần, nhưng nền lần thứ ba bất thường — 3 và 0 khung rơi so khoảng 100 ở hai lần trước. Ô 7 *Người dùng* vượt 2 trên 3, ô 7 *Học sinh* 1 trên 3, ô 9a 2 trên 3: chưa ổn định. Ô 10 *Học sinh* 0 trên 3 |
| **Điều kiện đo không sạch** | Lượt đo này chạy song song với hai lượt test nặng — `ng test` và lưới giao diện —, nên số có thể nhiễu |
| **Mất số giữa hai lần chạy** | Tệp kết quả của phép đo trên màn thật mất dữ liệu giữa lần chạy thứ hai và thứ ba, chưa rõ vì sao. Số lần thứ ba của ô 5 chỉ còn trong báo cáo của `test-engineer` |

## Quyết định

1. **Người dùng chốt: mức Rõ, chỉ trên nhánh `projects/trung-tam-day-them/dev`, không gộp `main`** — cùng chế độ quyết định 1 của ADR-0170. `main` giữ luật chuyển động hôm nay. Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng các tệp Core kể ở hàng đầu bảng *Tiêu cực*.

2. **Kiến trúc sư chốt luật chuyển động mới, thay câu đầu, bảng và mục *Khi nào KHÔNG animate* của `DESIGN.md` §7; `design-expert` khai giá trị theo khung này.**
   - **Trần thời lượng.** Một chuyển động tối đa **350 ms**. Một chuỗi lần lượt tối đa **mười** phần tử, mỗi bước trễ tối đa **40 ms**; phần tử thứ mười một trở đi hiện cùng phần tử thứ mười. Mọi chuyển động của một lần dựng màn xong trong **700 ms**. Các chuỗi chạy song song, không nối đuôi nhau. Nguồn: giá trị lớn nhất của mức Rõ, bảng *Mức Rõ là gì*.
   - **Thuộc tính được chạy.**
     - `transform`, `opacity` — ở mọi chỗ §7 liệt kê.
     - `background-color`, `color`, `border-color` — khi rê, nhấn, chọn trên control tương tác và mục danh sách: nút, nút trang, mục menu, mục ô chọn, mục thanh bên, chữ của `Segmented`, `Tabs`.
     - **Hai ngoại lệ bố cục có tên**, mỗi cái là ô riêng của cổng ở quyết định 9 và là chỗ đầu tiên phải giảm khi vượt:
       - `grid-template-rows` của nhóm menu bên và vùng *Xem chi tiết* của hộp thông báo. **Đã giảm bậc 2 ngày 2026-11-26:** chỉ mờ, chiều cao đổi tức thì — ngoại lệ này hôm nay cũng không còn chỗ dùng;
       - bề rộng của menu bên, kéo theo bề rộng thẻ thanh đầu của ADR-0172 và vùng nội dung. **Đã giảm bậc 2 ngày 2026-11-26:** bề rộng đổi một lần, chỉ cây menu mới mờ vào — ngoại lệ này hôm nay không còn chỗ dùng.
     - Bóng hiện, ẩn chỉ bằng `opacity` của một lớp giả mang bóng; bóng tối đa hai lớp như ADR-0146 quyết định 8.
   - **Vẫn cấm.**
     - `transition: all`.
     - Hoạt cảnh trên `box-shadow`, `filter`, `backdrop-filter`, `height`, `top`, `left`, `inset`, `margin`, `padding`; trên bề rộng ngoài ngoại lệ của menu bên.
     - View Transitions, kể cả `view-transition-name` — quyết định 5.
     - Viết `mix-blend-mode`, kể cả để đè giá trị mặc định của trình duyệt (F79).
   - **Chỗ vẫn tức thì.**
     - Nền của hàng và ô `DataGrid` khi rê, chọn.
     - Nội dung bảng đổi sau lọc, sắp xếp, đổi trang lưới.
     - Điều hướng chỉ đổi query hay fragment.
     - Vòng focus.
     - Thông điệp lỗi xuất hiện; con số cập nhật liên tục; danh sách combobox đổi theo phím gõ.
     - Lớp nổi đổi vị trí hay lật lúc cuộn.
     - Đầu trang thu gọn của `ObjectPage`; dải phủ thanh bên dưới 600px giữ hoạt cảnh có sẵn.
     - **Hàng chính đầu trang của ADR-0172 dời chỗ** qua 600px. Chuyển động vào gắn với lúc dựng — mở lớp nổi, kích hoạt tuyến, lần đầu dữ liệu về —, không gắn với lúc một phần tử được chèn lại vào DOM.
   - **Không bắt người dùng chờ.**
     - Phần tử đang ra mang `inert`: không nhận chuột, không nhận focus, ra khỏi cây trợ năng.
     - Focus trả về nút đã gọi ngay khi lệnh đóng chạy; hành động của mục menu chạy ngay khi bấm.
     - Mở lại trong lúc bản cũ đang ra thì bản đang ra gỡ ngay — một lớp nổi neo một lúc.
     - Nội dung đang vào nhận tương tác ngay.
   - **Đường cong nảy** — vượt 1 ở cuối — chỉ cho ba chỗ: chiều vào, lúc nhả nút, và núm `Segmented`, `Tabs` trượt tới mục chọn — người dùng chọn theo bản xem trước mức Rõ. Chiều ra — lớp nổi, hộp thoại, toast rời màn — không nảy. Nút nổi lên khi rê và về chỗ khi rê ra dùng một khai báo chuyển tiếp, cùng một đường cong cho cả hai chiều; lúc về chỗ không tính là chiều ra và không tách đường cong riêng.
   - **Kính của ADR-0171.** Trong lúc chạy, không đặt `opacity` nhỏ hơn 1, `filter`, hay `will-change` của hai thuộc tính đó lên **tổ tiên** của một `core-card` mang kính. Tổ tiên như vậy thành gốc phông nền, và thẻ mất lớp trang trí phía sau suốt lúc chạy — *suy diễn* từ đặc tả Filter Effects cấp 2, chưa kiểm trên Chrome. Chuỗi khối lần lượt chạy trên chính thẻ, không trên phần tử bọc ngoài chứa thẻ. Không chuyển động nào chạy trên `backdrop-filter`.

3. **Kiến trúc sư chốt: nhịp mới của lớp nổi neo vẫn một chủ ở `DESIGN.md` §7, ADR-0127 giữ nguyên.**
   - Gốc phóng theo phía neo, kể cả khi lật, do CDK ghi: `withTransformOriginOn` của chiến lược định vị neo; menu CDK nhận cùng việc qua input `cdkMenuTriggerTransformOriginOn`.
   - Hoạt cảnh đặt trên panel bên trong pane, không trên `.cdk-overlay-pane` — CDK ghi style định vị lên pane.

4. **Kiến trúc sư chốt cơ chế giữ phần tử tới hết hoạt cảnh ra: chọn theo đường đóng của CDK, không theo sở thích.** CDK để mỗi đường đóng một chỗ chặn khác nhau, nên một cơ chế không phủ được cả hai đường — phương án C, D.
   1. **Phần tử mà Angular gỡ khỏi một cha còn ở lại trong DOM** dùng `animate.leave` của `@angular/core`, ở dạng hàm: hàm của Core gắn `inert`, gắn lớp đang ra, rồi báo xong khi hoạt cảnh dài nhất kết thúc. Thuộc nhóm này:
      - lớp nổi mở bằng CDK Overlay, đóng bằng `detach()` — menu CDK, combobox, tooltip;
      - khối `@if` có chiều ra.

      **Popover, filter, filter-chips đổi đường đóng.** Đóng bằng `detach()`, giữ `OverlayRef` tới khi chủ bị huỷ rồi mới `dispose()` — như menu CDK. `detach()` để pane sống tới khi phần tử đang ra rời DOM.
   2. **Hộp thoại và bảng chọn ngày mở qua CDK Dialog.** `DialogRef.close()` gọi `dispose()`, gỡ host ngay, nên `animate.leave` không giữ được gì. Core chặn ở **một** điểm trong Core, cùng cách Angular Material dựng hộp thoại trên CDK Dialog:
      - lần gọi đóng đầu đã qua `canClose` thì gắn lớp đang ra, `inert` lên khung và nền che, trả focus;
      - hết hoạt cảnh dài nhất thì gọi đóng thật với kết quả cũ.

      Điểm chặn là `closePredicate` đã có ở `OverlayStackService`, hay một lớp bọc `DialogRef` — `frontend-expert` chọn. Logic chờ không chép vào từng component. Bảng chọn ngày đi qua cùng điểm. Đóng cưỡng bức — chủ bị huỷ, `closeAll` khi điều hướng — gỡ ngay, không chiều ra.
   3. **Toast** giữ cơ chế hẹn giờ theo thời lượng đã tính có sẵn — neo ở *Bối cảnh*.

   Cả ba chạy bằng sự kiện CSS và thời lượng đã tính, nên khối F63 phủ được chúng. `animate.leave` không đưa bộ chạy hoạt ảnh của Angular trở lại: không gói, không provider. F64 giữ nguyên; câu *Bộ chạy hoạt ảnh của Angular không được đặt* ở `DESIGN.md` §7 vẫn đúng, `design-expert` thêm một vế nói `animate.leave` không phải bộ chạy đó.

5. **Người dùng chốt ngày 2026-11-26, sau lượt đo: chuyển trang theo phương án F — chỉ chiều vào, bằng CSS lúc dựng màn, không View Transitions.** Bản đầu chọn chuyển cảnh gốc của View Transitions. Phép đo cho thấy nó nuốt cú bấm trong khoảng 250–450 ms sau đổi màn, và thêm 32 ms từ bấm tới khung vẽ kế — *Bối cảnh*. Trang cũ biến mất tức thì. Kiến trúc sư chốt cách thi hành và quan hệ với các chốt trước:
   - **Logic ở `core/`, một lời gọi ở composition root**, như bản đầu: một hàm của Core cấp dịch vụ nghe điều hướng; `app.config.ts` gọi nó cạnh `provideRouter`. Dự án dựng trên Core không gọi thì chỉ còn phần trượt của CSS, không vỡ gì. Không router feature `withViewTransitions`, không phần tử giả `::view-transition-*`.
   - **Vùng nội dung trượt lên** bằng `transform` trên phần tử chủ của màn — anh em sau `<router-outlet>` trong vùng nội dung của khung —, chạy khi phần tử đó được dựng. Chỉ `transform` ở phần tử chủ: `opacity` trên tổ tiên của thẻ kính biến tổ tiên thành gốc phông nền (ADR-0171).
   - **Khối mờ vào lần lượt chỉ khi chuyển trang** — lần điều hướng xong mà đường dẫn, không kể query và fragment, khác lần trước. Dịch vụ đánh dấu sau lần vẽ kế của lần điều hướng đó. Khối là con trực tiếp của phần tử chủ màn; khối bọc `core-card` thì dấu đặt lên từng thẻ, không lên phần tử bọc (quyết định 2 vế *Kính*). Không sửa từng màn.
   - **Khối chèn vào sau không chạy lại.** Chỉ khối đang có mặt lúc đánh dấu mang dấu. Khối chèn sau — dữ liệu về, thông báo bật lên — hiện theo luật của chính nó, như skeleton → nội dung, hay tức thì. Dấu gỡ sau một khoảng dài hơn trần 700 ms của một lần dựng màn, nên gỡ không cắt hoạt cảnh nào.
   - **Lần tải đầu** — vào ứng dụng, F5, sau đăng nhập — chỉ có phần trượt của phần tử chủ, không khối lần lượt. Bản đầu bỏ qua hẳn lần đầu vì chuyển cảnh mờ chéo từ một trang trắng; phần trượt không chụp ảnh, không thêm độ trễ, nên giữ.
   - **Điều hướng chỉ đổi query, fragment không chạy gì**: router dùng lại component, phần tử chủ không dựng lại, dịch vụ không đánh dấu. Kho danh sách điều hướng mỗi lần đổi trang, lọc, tìm của lưới — neo ở *Bối cảnh* —, nên đây vẫn là điều kiện để ngưỡng đổi trang của [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) không bị chạm.
   - **Đổi tham số đường dẫn mà router dùng lại component** — `/x/1` sang `/x/2` —: khối lần lượt chạy vì đường dẫn đổi, phần tử chủ không trượt vì không dựng lại.
   - **Hàng chính đầu trang trên thẻ thanh đầu (ADR-0172)** đổi tức thì; chỉ vùng nội dung có chiều vào.
   - **Giảm chuyển động** theo quyết định 6: không trượt, không trễ lần lượt; khối mang dấu chuyển trang cũng mang `data-core-fade`, nên mờ vào cùng lúc trong 100 ms.

6. **Người dùng chốt ngày 2026-11-26: khi bật giảm chuyển động, chỉ còn mờ 100 ms.**
   - Chỗ có chiều vào, ra — lớp nổi, hộp thoại, nền che, toast, chuyển trang, skeleton → nội dung, nội dung mở rộng, hàng lần lượt — **chỉ còn mờ, 100 ms**.
   - Không phóng, trượt, nảy, trễ lần lượt.
   - Núm nhảy thẳng; bề rộng menu bên và chiều cao nhóm đổi tức thì; FLIP tắt; rê chuột đổi màu tức thì.
   - Chỉ báo bận chậm lại như hôm nay.
   - **Kiến trúc sư chốt cách thi hành.** Khối F63 giữ làm lưới an toàn cho mọi chuyển động không ai thiết kế nhánh giảm — kể cả CSS của CDK. Phần tử mang nhánh mờ thiết kế sẵn mang một dấu riêng và ra khỏi khối, như `data-core-loop` hôm nay. Chỉ chính phần tử ra khỏi khối, con cháu vẫn trong khối. Tên dấu do `frontend-expert` đặt. Phần tử đó đọc token mà bộ sinh đã đổi giá trị trong khối `prefers-reduced-motion` — quyết định 8 —, nên mờ 100 ms và không dịch chuyển. Dòng F63 ở [`../RULES-FE.md`](../RULES-FE.md) mang vế dấu miễn này.
   - *Mọi thứ tức thì* như luật cũ: phương án I.

7. **Kiến trúc sư chốt: đổi theme tắt chuyển tiếp trong một khung.** Từ quyết định 2, nhiều control mang chuyển tiếp màu. Bật sáng ↔ tối thì chúng chuyển màu chậm hơn phần còn lại. `ThemeService` của `core/theme` gắn một dấu tắt `transition` lên gốc trước khi đổi `data-core-color`, gỡ sau một khung. Đổi theo hệ điều hành ở chế độ `auto` không chặn được — *Tiêu cực*.

8. **Kiến trúc sư chốt nguyên tắc token; `design-expert` khai tên và giá trị ở `DESIGN.md` §12.**
   1. **Không thêm nhóm.** Nguyên thuỷ dùng nhóm có sẵn trong danh sách đóng: `duration`, `ease`, `scale`; khoảng trượt trỏ nguyên thuỷ `space` hay `size` bằng `rem`, kể cả độ nổi một, hai điểm ảnh. Ngữ nghĩa nằm trong nhóm `motion`.
   2. **Tầng ngữ nghĩa đặt tên theo vai chuyển động, một vai một token.** Vai là chỗ cộng pha: lớp nổi neo một vai (ADR-0127), hộp thoại, nền che, toast, rê nút, rê thẻ, rê mục danh sách, núm, mở rộng, hàng lần lượt, chuyển trang, menu bên, skeleton. Lý do: giảm một chỗ theo quyết định 9 là sửa một hàng bảng, không sửa CSS, không kéo theo chỗ khác. Thời lượng giữ tiền tố `--core-motion-duration-` để bộ sinh còn nhận ra.
      - **Một vai một token cho mỗi loại giá trị mà vai đó có riêng**: thời lượng, độ phóng, khoảng trượt, bước lần lượt — và đường cong khi vai có đường cong riêng, như đường cong nảy. Vai đi đường cong chuẩn đọc thẳng `--core-motion-ease-standard`, không mang token đường cong riêng. Lý do: thang giảm ở quyết định 9 chạm thời lượng, độ phóng, khoảng trượt và đường cong nảy, không chạm đường cong chuẩn. Vai nào về sau cần đường cong khác thì thêm `--core-motion-ease-<vai>` lúc đó, một hàng bảng cộng một chỗ đọc.
   3. **Mỗi vai một giá trị cuối; không token hệ số.** Giá trị Rõ bằng giá trị Vừa nhân 1,4 là cách tính lúc chép, ghi ở cột *vai*, không là token, không là `calc()` lúc chạy.
   4. **Đường cong:** cú pháp nguyên thuỷ ở §12.1 và `scripts/sinh-token.mjs` nhận thêm `cubic-bezier(x1, y1, x2, y2)`, `x` trong đoạn 0–1. Tên nguyên thuỷ theo hình dạng, không theo thương hiệu.
   5. **Giá trị khi giảm chuyển động khai ở bảng, bộ sinh phát** — một nguồn, không giá trị nào trong CSS của component.
      - Thời lượng về 0, trừ vai có token anh em `-duration-reduced`, cơ chế đã có cho `-loop`. Vai mờ của quyết định 6 mang anh em đó.
      - Độ phóng về 1; khoảng trượt về 0; bước lần lượt về 0; đường cong nảy về `--core-motion-ease-standard`.
      - Quy tắc của các loại không phải thời lượng ghi ở §12.1 — `design-expert`; bộ sinh và canary F78 mở theo — `frontend-expert`.
   6. Tên không mang `glass`, `liquid`, `material`, `vibrancy` (ADR-0153 quyết định 8, ADR-0171 quyết định 3). `--core-motion-ease-enter`, `-ease-exit` từng gỡ ở §12.5: dùng lại được nếu vai khớp, kèm dòng *(mới)* ở §12.5.

9. **Người dùng chốt cổng và quy tắc giảm; kiến trúc sư chốt cách đo.**
   1. **Số nền trước thi công.** `test-engineer` chạy F82 — `npm run e2e:hieu-nang` — và phép đo kính — trong `src/FE`, `npx playwright test -c playwright.do-kinh.config.ts` — trên mã hôm nay, lưu số. Hai số nền đã đo 2026-11-26, đều đạt: F82 bốn ô, phép đo kính bốn ô — hàng *F82 lần ghi cuối* và *Số nền phép đo kính* ở *Bối cảnh*.
   2. **Sau thi công, hai bộ đó chạy lại.**
      - Ô đạt trước phải còn đạt.
      - Ô đỏ trước không là cổng của ADR này, nhưng trung vị không được tệ hơn số nền quá 20 % — ngưỡng nhiễu của ADR-0146 quyết định 11. Tệ hơn thế thì tính là vượt.
      - Ngưỡng đổi trang lưới của ADR-0151 vẫn áp — kiểm luôn việc điều hướng chỉ đổi query không chạy chuyển động.
      - Ca bố cục ổn định của ADR-0146 quyết định 6 chạy lại, không nới. FLIP và hai ngoại lệ bố cục có thể sinh mục `layout-shift`.
   3. **Phép đo chuyển động, mới.**
      - **Cách chạy:** CPU 4×, khung nhìn 1440×860, theme sáng, không giảm chuyển động. Chạy trên GPU, ghi chế độ kết xuất mỗi lượt — cùng cách chạy của ADR-0171 quyết định 4, vì nhiều ô chạy trên hay cạnh thẻ kính. Dùng lại cấu hình `playwright.do-kinh.config.ts` và `demKhungKetHop`; chỉ thêm cấu hình mới nếu cách chạy khác. Tên tệp đo do `test-engineer` đặt.
      - **Chạy ẩn — người dùng chốt ngày 2026-11-26.** Phép đo không hiện cửa sổ, không giành focus: Chrome thật ở chế độ không giao diện mới, GPU bật qua ANGLE, một trình duyệt và một trang dùng chung cho mỗi worker — *Bối cảnh*. Đây là một trong hai cách chạy ADR-0171 quyết định 4 đã cho phép — *không giao diện với GPU bật*; cách có cửa sổ thôi dùng, cho cả phép đo kính lẫn phép đo chuyển động.
        - Mỗi lượt ghi chế độ kết xuất đọc từ chính phiên đo — `gpu_compositing`, `rasterization`, tên bộ vẽ. Phiên nào vẽ bằng SwiftShader hay kết xuất phần mềm thì số chỉ để tham khảo, không quyết đạt.
        - **Không chạy song song với lượt test nặng — kiến trúc sư chốt.** `ng test`, lưới giao diện, build chạy cùng lúc thì tranh CPU, GPU với phép đo. Lượt đo đã lỡ chạy song song thì báo cáo ghi rõ; một ô thành *vượt* chỉ từ lượt đó thì đo bù lúc máy rảnh trước khi đi tiếp thang. Ngoại lệ: kết luận khớp hướng với lượt đo sạch trước đó của cùng ô — như ô 5 ngày 2026-11-26.
        - Mỗi lần chạy ghi số vào tệp kết quả riêng, không ghi đè tệp của lần trước; ngày 2026-11-26 một tệp chung mất số giữa hai lần chạy. Cách làm do `test-engineer` chọn.
      - **Trên màn thật — người dùng chốt ngày 2026-11-26.** Lượt đo trên trang trưng bày cho nền không đạt ở mọi ô — *Bối cảnh*. Phép đo chạy trên màn danh sách thật trong khung, ưu tiên *Người dùng* của Core và *Học sinh* của module, với dữ liệu giả của lưới giao diện, cỡ trang 100 — trần của ADR-0146 quyết định 1, chỗ nặng nhất. Ô nào cần thứ hai màn đó không có — hộp thoại, `Segmented`, `Tabs`, thẻ bấm được — chạy trên màn thật có thứ đó. Chưa màn thật nào có thì chỗ đó không là ô cho tới khi có; báo cáo lượt ghi tên chỗ. Trang trưng bày giữ cho F82 (ADR-0149 quyết định 7), không làm nền của phép đo chuyển động.
        - **Trạng thái 2026-11-26:** ô 6b `Tabs` và ô 9b thẻ bấm được chưa phải ô đo — chưa màn thật nào dùng. Hai chỗ chạy giá trị bậc 1 đã chốt sau lượt trên trang trưng bày; số đo thử ở đó chỉ để tham khảo. Màn thật đầu tiên dùng `Tabs` hay thẻ bấm được thì ô đó vào bộ đo ở lượt chạm màn đó, `test-engineer` ghi số đầu tiên vào báo cáo lượt.
        - **Ô 3 toast — kiến trúc sư chốt: chấp nhận đo qua luồng thật có hộp xác nhận, không dựng ô riêng.** Toast nhỏ, chạy `transform` và `opacity` trên luồng kết hợp; dựng một đường sinh toast chỉ cho phép đo là móc test trong mã sản phẩm — phương án K đã loại. Cái giá: ô 3 chỉ thấy chi phí toast vượt nhiễu của luồng xoá — hộp thoại, lưới —, nên thường cho *chi phí ở màn*. Màn thật có luồng sinh toast mà không qua hộp thoại — xuất tệp chẳng hạn — thì ô 3 chuyển sang luồng đó. Lượt thử tay ở quyết định 14 vẫn thấy toast.
      - **Mỗi ô là một chỗ chuyển động.** Lặp tương tác liên tục ba giây, áp đúng ba ngưỡng cuộn của ADR-0146 quyết định 4 lên cả khoảng đó:
        - khung trung vị tối đa 17 ms;
        - p95 tối đa 33,4 ms;
        - khung rơi tối đa 2 % — 3 trên 180.

        Đo cả khoảng `requestAnimationFrame` lẫn khung rơi ở luồng kết hợp, như ADR-0171 quyết định 4. Ba lượt, lấy trung vị.
      - **Ô tối thiểu:**
        1. mở, đóng menu trên màn danh sách có lưới 100 dòng;
        2. mở, đóng hộp thoại trên màn có thẻ kính;
        3. ba toast vào, ra, dồn chỗ;
        4. thu, mở menu bên trên màn danh sách có lưới 100 dòng;
        5. mở, đóng nhóm menu bên;
        6. đổi lựa chọn `Segmented` và `Tabs`;
        7. lưới 100 dòng hiện lần đầu;
        8. chuyển trang giữa hai màn trong khung, một màn có thẻ kính;
        9. rê qua dải nút và dải thẻ bấm được;
        10. cuộn bánh xe với con trỏ đứng trên cột hành động của lưới — nút trong ô đổi trạng thái rê liên tục;
        11. skeleton → nội dung.
      - **Chuyển trang thêm một số:** khoảng từ lúc bấm tới khung vẽ kế không tăng quá một khung, 16,7 ms, so với khi tắt chuyển động. ADR-0146 không có ngưỡng cho chuyển trang; con số này đo phần chuyển động thêm vào, không đo màn.
   4. **Phân định một ô — kiến trúc sư chốt ngày 2026-11-26, thay câu bản đầu.** Câu bản đầu viết *tắt chuyển động đạt, hay tốt hơn quá 20 %*, không nói chỉ số nào, nền nào; trên nền nặng nó tính cả chênh do nhiễu.
      - **Nền của một ô** là cùng màn, cùng thao tác, chỉ chỗ đang đo tắt chuyển động — bậc 3 của thang ở mục 5 —, phần còn lại của trang giữ như khi bật. Lượt đo 2026-11-26 cho thấy nền *tắt toàn bộ* lẫn cả chi phí của chỗ khác: tắt riêng một chỗ vẫn nặng hơn tắt toàn bộ ở nhiều ô. Chỗ chưa tắt riêng được thì dùng tệp style tắt toàn bộ của quyết định 10 và ghi rõ. Bật và nền chạy xen kẽ trong cùng phiên, mỗi bên ba lượt, lấy trung vị.
      - **Đạt** khi bật mà đạt ba ngưỡng tuyệt đối ở mục 3 — không cần so nền.
      - **Vượt**, khi bật mà không đạt ngưỡng tuyệt đối:
        - nền đạt ngưỡng tuyệt đối; hoặc
        - nền cũng không đạt, và một chỉ số tệ hơn nền quá cả mức tuyệt đối lẫn 20 % của nền: trung vị quá 20 %; p95 quá một khung, 16,7 ms; khung rơi `requestAnimationFrame` hay luồng kết hợp quá 3 trên 180 khung.
      - Ba mức của ngưỡng chênh mượn từ chính ADR-0146: một khung là bước của p95 ở quyết định 4, 3 trên 180 là trần khung rơi ở quyết định 4, 20 % là ngưỡng nhiễu ở quyết định 11. Đòi vượt cả mức tuyệt đối lẫn 20 % để nhiễu trên nền nặng không thành *vượt*, và một chênh nhỏ trên nền nhẹ cũng không.
      - Nền không đạt mà chênh trong ngưỡng: chi phí ở màn, không ở chuyển động — báo số, không giảm chuyển động.
      - **Kết luận qua ba lần chạy — kiến trúc sư chốt sau lượt đo lại 2026-11-26.** Một lần chạy là một lượt đủ bộ đo, ba lượt bật và ba lượt nền xen kẽ. Mỗi ô có ba lần chạy độc lập trong cùng ngày, cùng máy; thiếu lần nào thì chạy bù tới đủ ba.
        - **Vượt** khi cả ba lần chạy đều vượt theo các gạch trên. Chỉ ô vượt mới bắt giảm theo thang ở mục 5.
        - **Chưa ổn định** khi vượt ở một hay hai lần: báo số từng lần, không bắt giảm. Người dùng vẫn chọn giảm được, như ô 10 ngày 2026-11-26.
        - Lý do: trên nền nặng, kết luận của cùng một ô đổi giữa các lần chạy — lượt đo lại ngày 2026-11-26 cho sáu ô đổi kết luận. Lấy đa số hai trên ba thì năm ô nữa thành vượt trong cùng lượt — ô 4, 6a, 8, 10, 11 —, trong đó có những chỗ người dùng vừa chọn giữ chờ lượt thử tay. Đòi cả ba lần là chọn ít báo nhầm hơn, đổi lại bỏ sót được một chi phí chỉ hiện ở một phần các lần chạy. Lượt thử tay ở quyết định 14 là lưới đỡ cho phần bỏ sót đó.
   5. **Vượt thì giảm đúng chỗ đó — người dùng chốt.** Thang, dừng ở bậc đầu tiên đạt:
      1. rút thời lượng, độ phóng, khoảng trượt của chỗ đó về mức Vừa;
      2. bỏ phần đắt nhất của chỗ đó:
         - lần lượt → bớt số phần tử, rồi hiện cùng lúc;
         - FLIP → dồn chỗ tức thì;
         - ngoại lệ bố cục → chỉ mờ, kích thước đổi tức thì;
         - menu bên → vùng nội dung đổi bề rộng một lần;
         - nút trong ô lưới → tức thì;
      3. tắt chuyển động chỗ đó.

      Mỗi lần giảm:
      - một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), kèm số trước và sau;
      - `design-expert` sửa giá trị của vai đó ở §12 và hàng §7;
      - báo người dùng trong báo cáo lượt.

      Không giảm chỗ khác *cho chắc*.
   6. Chỉ máy dev, chưa CI — như F82 (ADR-0146 quyết định 11). `frontend-expert` chạy lại phép đo chuyển động cuối mỗi lượt chạm component có chuyển động, khung ứng dụng hay CSS toàn cục; `core-reviewer` đọc số trong báo cáo lượt.
   7. **Lượt 2026-11-26 và các chỗ đã giảm — người dùng chốt.** Lượt đo trên trang trưng bày chạm dấu hiệu *bắt giảm quá nửa số ô*. Người dùng xem lại mức, không lùi cả mức, chọn giảm có chọn lọc:
      - menu bên — bậc 2: bề rộng đổi một lần, chỉ cây menu mới mờ vào;
      - bậc 1, về mức Vừa: núm `Segmented`, `Tabs`; rê nút; rê thẻ bấm được; nhóm menu bên; toast;
      - mọi chỗ khác giữ mức Rõ.

      Mỗi chỗ một dòng nhật ký kèm số trước và sau. Số *sau* của bậc 1 đo thử trên trang trưng bày chưa đủ để kết luận theo mục 4. Phép đo lại trên màn thật quyết; chỗ nào còn vượt thì đi tiếp thang ở mục 5, theo lời người dùng chốt ban đầu.

      **Sau lượt đo lại trên màn thật — người dùng chốt ngày 2026-11-26, giảm thêm ba chỗ:**
      - ô 5 nhóm menu bên — bậc 2: chỉ mờ, chiều cao đổi tức thì; thời lượng vai `expand` về 0, kéo theo vùng *Xem chi tiết* cùng vai;
      - ô 7 lưới hiện lần đầu — bậc 1: `row-enter` 200 ms, `stagger-row` 25 ms;
      - ô 10 nút trong hàng lưới — bậc 2: rê đổi màu tức thì, không nổi.

      Giữ nguyên, người dùng quyết sau lượt thử tay trên máy yếu: khối chuyển trang lần lượt (ô 8), núm `Segmented` (ô 6a), rê dải nút (ô 9a — mới chạy hai lần, cần lần thứ ba theo mục 4). Ô 5, ô 7 vượt cả ba lần; ô 10 chưa ổn định — người dùng chọn giảm. Số đo thử của ô 7 ở bậc 1 và ô 10 ở bậc 2 trong cùng lượt chưa tốt hơn số trước — các dòng nhật ký; lượt đo sau trên mã đã giảm quyết, còn vượt thì đi tiếp thang.

      **Sau lượt đo lại lần hai, chạy ẩn, ngày 2026-11-26** — *Bối cảnh*:
      - ô 5 nhóm menu bên vượt cả ba lần ở bậc 2 → **bậc 3, theo thang người dùng đã chốt**: tắt chuyển động của nhóm — thời lượng vai `expand-content` về 0, kéo theo vùng *Xem chi tiết*; mở, đóng nhóm tức thì. Lượt đo chạy song song với lượt test nặng, nhưng kết luận khớp hướng với lượt đo sạch trước đó — mục 3;
      - ô 10 *Người dùng* vượt cả ba lần, nhưng nền lần thứ ba bất thường: **chờ đo bù** lúc máy rảnh, chưa đi tiếp thang;
      - ô 7 *Người dùng*, ô 7 *Học sinh*, ô 9a: chưa ổn định — không giảm thêm; ô 10 *Học sinh*: không vượt lần nào.

10. **Kiến trúc sư chốt cách giữ lưới giao diện và spec unit ổn định, không thêm móc test vào mã sản phẩm.**
    - **Lưới giao diện giữ `reducedMotion: 'reduce'`.** Lớp hạ tầng e2e nạp trước khi trang chạy **một tệp style** chỉ có trong mã test: đưa thời lượng và độ trễ của `animation`, `transition` về `0.01ms` bằng `!important` — cho mọi phần tử, trừ phần tử mang `data-core-loop` cùng con cháu như F63. Giữ `0.01ms` để `animationend`, `transitionend` vẫn bắn. Script gỡ `document.startViewTransition` của bản đầu hết lý do khi chuyển trang theo phương án F — quyết định 5 —, gỡ khỏi lớp hạ tầng e2e.
    - Phép đo màu, tương phản chạy sau `choTrangYen` như hôm nay. Đo thứ cuối cùng hiện ra là đủ cho lớp A; trạng thái giữa lúc mờ không phải thứ lớp A đo.
    - **Ca chuyển động riêng, có tên, tắt tệp style trên.** Tối thiểu:
      - chiều ra giữ phần tử tới hết hoạt cảnh, phần tử đang ra mang `inert`;
      - focus trả ngay khi đóng;
      - mở lại khi đang ra;
      - đóng popover và hộp thoại vẫn có chiều ra — ca này bắt người sửa sau quay về `dispose()` trần;
      - điều hướng chỉ đổi query không chạy chuyển động vào;
      - chuyển trang: khối có mặt lúc đổi màn mờ vào lần lượt; khối chèn sau không chạy lại; lần tải đầu chỉ trượt, không khối lần lượt;
      - cú bấm ngay sau khi đổi màn tới được phần tử của màn mới. Lượt 2026-11-26 trên View Transitions cho thấy cú bấm bị nuốt; người dùng chọn phương án F. Ca giữ để bắt tái phát khi có người đưa lại cơ chế chụp ảnh trang;
      - nhánh giảm chuyển động của quyết định 6: mờ 100 ms, không phóng, trượt, trễ lần lượt;
      - đổi theme không chạy chuyển tiếp màu;
      - hàng chính đầu trang dời qua 600px không chạy chuyển động vào.
    - **Spec unit** chạy trên Chromium thật.
      - `animate.leave` tắt sẵn trong TestBed.
      - Ca chạm chiều ra của hộp thoại chờ hết hoạt cảnh, hay nạp cùng tệp style — `test-engineer` chọn.
      - Ảnh ghim component chụp sau khi hết hoạt cảnh.
    - Không đổi hành vi người dùng thấy, nên không có câu cho người dùng ở đây.

11. **P1, P2 dưới luật mới.**
    - **P1 hết** khi `Toast.md` nhận chuyển động mức Rõ — trượt ngang từ phải, đọc token khoảng trượt của vai toast — và mã đổi theo. Mã thôi đọc `--core-space-gap-lg` cho chuyển động: token khoảng cách không dùng cho chuyển động.
    - **P2 hết** khi nền che hộp thoại khai chuyển động của chính nó bằng token vai *nền che*, và đè `transition` 400 ms của CSS cấu trúc CDK. Ô 2 của quyết định 9 và ca chuyển động của hộp thoại kiểm nền che tới độ mờ đích đúng thời lượng token. Cùng luật cho mọi CSS cấu trúc CDK mang thời lượng riêng: Core đè bằng token, không để hai nhịp cùng lái một phần tử.

12. **Luật ở [`../RULES-FE.md`](../RULES-FE.md).**
    - **Thêm F87** — chuyển động chỉ đọc token `--core-motion-*`, chỉ trên thuộc tính §7 cho phép, chỉ trên nhánh. Review canh, chưa có cổng ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)).
    - **Lệnh tự rà vế số viết cứng.** Chạy ở gốc repo, PASS khi không in gì; đối chiếu 2026-11-26: không in gì. Lệnh không thấy thuộc tính bị cấm, `transition: all` hay chuyển tiếp trên hàng, ô lưới — đọc tay.

      ```bash
      grep -rnE '(^|[^a-z0-9.-])[0-9.]+m?s([^a-z0-9-]|$)|cubic-bezier\(' src/FE/src --include=*.scss --include=*.css | grep -v '/sinh-' | grep -E 'transition|animation|cubic-bezier' | grep -v '0.01ms !important'
      ```

    - **F63 thêm vế dấu miễn của quyết định 6**, chỉ trên nhánh. Để bộ luật luôn đọc của `core-reviewer` ở dưới ngưỡng §23 của cổng tài liệu, bối cảnh ô *Ép bằng gì* của F63 dời sang [`../wiki-core/fe/ly-do/RULES-FE.md`](../wiki-core/fe/ly-do/RULES-FE.md); câu luật giữ nguyên phần còn lại.

13. **Người dùng chốt ngày 2026-11-26: ghi luật web LW15 ngay trong lượt này, giữ mức Rõ ở rê nút, rê mục danh sách, núm `Segmented`, `Tabs`.** Ba chỗ đó đi ngược HIG `motion` ở câu *không thêm chuyển động cho tương tác lặp lại thường xuyên*.
    - Theo `DESIGN.md` §1.1, một luật web là một hàng §1.1, một hàng `luật web` ở §1.2 và một dòng nhật ký. Hai hàng ở `DESIGN.md` do `design-expert` viết; dòng 2026-11-26 *Luật web LW15* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) do kiến trúc sư ghi cùng lượt này.
    - Người dùng trả lời bằng câu *Sửa luật trong lượt này*; phiên chính hiểu là đồng ý ghi LW15. Người dùng hiểu khác thì ba chỗ đó về mức Nhẹ — phương án O — bằng một dòng nhật ký.
    - Câu chữ hàng LW11 — vế *chuyển động chỉ `transform`, `opacity`* — và hàng 23, 24 của §1.2 đổi theo ADR này, không cần luật mới.

14. **Người dùng chốt ngày 2026-11-26: lượt thử tay trên máy văn phòng yếu của [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) quyết định 4 thêm bốn bước.** ADR-0171 giữ nguyên, mang trạng thái *Bổ sung bởi* ADR này.
    1. Mở, đóng hộp thoại trên màn có thẻ kính.
    2. Chuyển trang giữa hai màn trong khung.
    3. Thu, mở menu bên trên màn danh sách.
    4. Mở, đóng menu.

    Phép đo của quyết định 9 đạt mà bước nào thấy giật thì chỗ đó tính là vượt, giảm theo thang ở quyết định 9 mục 5. Muốn tách chi phí chuyển động khỏi chi phí kính hay màn: tắt *Hiệu ứng hoạt ảnh* của Windows rồi thử lại — hết giật thì chi phí ở chuyển động. Trình duyệt có truyền cài đặt đó sang `prefers-reduced-motion` không: chưa kiểm, cùng lỗ hổng mà ADR-0171 ghi cho *Hiệu ứng trong suốt*.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Mức Nhẹ: giữ trần 150 ms và chỉ `transform`, `opacity`

Đây là phương án đơn giản nhất, đề xuất của `design-expert`.

**Được:**

- Không lật ADR nào.
- Không ngoại lệ bố cục, không phép đo mới bắt buộc.
- Giảm chuyển động giữ *mọi thứ tức thì*.

**Mất:** cảm giác người dùng chọn — không nảy, không trượt theo phía neo, menu bên và nhóm vẫn nhảy.

**Vì sao loại:** người dùng bấm thử cả ba mức trên component thật và chọn Rõ. Giữ làm đích lùi cả mức — mục *Rút lui nếu sai*.

### Phương án B — Mức Vừa

**Được:** thời lượng ngắn hơn Rõ khoảng 30 %; không hoạt cảnh menu bên, không skeleton mờ chéo — bớt ngoại lệ đắt nhất.

**Vì sao loại:** người dùng chọn Rõ. Mức Vừa là bậc 1 của thang giảm từng chỗ ở quyết định 9.

### Phương án C — Chiều ra chỉ bằng `animate.leave`

**Được:**

- API của Angular, ổn định từ 20.2, tắt sẵn trong TestBed.
- Bắt mọi đường đóng nội bộ của menu CDK mà không phải chặn từng đường.

**Mất:** CDK Dialog gỡ host bằng `dispose()` ngay trong `close()`. Phần tử bị cắt cùng host, `animate.leave` không giữ được. Muốn dùng thì phải bỏ CDK Dialog, tự dựng hộp thoại trên CDK Overlay — viết lại `dialog-host`.

**Vì sao loại:** không phủ hộp thoại và bảng chọn ngày.

### Phương án D — Chiều ra chỉ bằng lớp đang ra của Core, như toast

**Được:** một cơ chế, tường minh, cùng khuôn với toast.

**Mất:** menu CDK đóng từ nhiều đường nội bộ — `Esc`, bấm ngoài, bấm mục, phím trái ở menu con. Không đường nào đi qua mã của Core trước khi view bị huỷ. Chặn được thì phải chép logic đóng của menu CDK vào Core.

**Vì sao loại:** không phủ menu mà không tách nhánh khỏi CDK.

### Phương án E — Bỏ chiều ra: chỉ chiều vào có hoạt cảnh

**Được:** không cơ chế giữ phần tử nào; ca test đếm phần tử ngay sau đóng không đổi.

**Mất:** nửa cảm giác của mức Rõ — người dùng thấy lớp nổi, hộp thoại thu và mờ khi đóng trên bản xem trước.

**Vì sao loại:** trái mức người dùng chọn. Còn là bậc 3 của thang giảm cho chiều ra của từng chỗ.

### Phương án F — Chuyển trang chỉ chiều vào, bằng CSS lúc dựng màn, không View Transitions

**Được:**

- Không chạm cấu hình router.
- Điều hướng chỉ đổi query tự không chạy, vì router dùng lại component.
- Không chụp ảnh trang, không khoảng có thể nuốt cú bấm.
- Chạy ở mọi trình duyệt trong sàn.

**Mất:** trang cũ biến mất tức thì thay vì mờ ra; tiêu đề trên thẻ thanh đầu đổi tức thì nếu không thêm hoạt cảnh riêng.

**Bản đầu loại:** bản xem trước người dùng chọn có trang cũ mờ ra chồng trang mới; giữ làm đích lùi khi cú bấm bị nuốt.

**Được chọn ngày 2026-11-26 — người dùng chốt, quyết định 5:** phép đo cho thấy View Transitions nuốt cú bấm trong khoảng 250–450 ms sau đổi màn.

### Phương án Q — Giữ View Transitions, rút thời lượng chuyển cảnh

**Được:** giữ trang cũ mờ ra như bản xem trước; một hàng token.

**Mất:** khoảng nuốt cú bấm gồm cả lúc trình duyệt chờ màn mới vẽ xong, không chỉ lúc mờ — *suy diễn* từ lượt đo: ở CPU 1×, cú bấm sau 250 ms vẫn bị nuốt 3 trên 3 lần. Rút thời lượng thu hẹp khoảng đó, không gỡ được nó; ở máy chậm khoảng đó dài ra. Vẫn chụp ảnh cả khung nhìn mỗi lần đổi màn.

**Vì sao loại:** người dùng chọn phương án F.

### Phương án R — Lùi cả mức về Vừa

**Được:** một lần sửa bảng token; mọi chỗ nhẹ đi cùng lúc.

**Mất:** năm trên mười một ô không nặng lên khi bật, vẫn bị hạ theo.

**Vì sao loại:** người dùng chọn giảm có chọn lọc, đo lại trên màn thật — quyết định 9 mục 7.

### Phương án G — View Transitions đặt tên riêng cho `<main>`

**Được:** thanh bên, thẻ thanh đầu đứng yên thật, không mờ chéo lên chính nó.

**Mất:**

- Tiêu đề trong thẻ thanh đầu (ADR-0172) đổi tức thì, lệch nhịp với nội dung.
- `<main>` thành gốc phông nền, thẻ kính mất nền trang trí suốt lúc chuyển.

**Vì sao loại:** bản đầu chọn chuyển cảnh gốc. Từ 2026-11-26 không còn View Transitions nào — quyết định 5.

### Phương án H — Tự gọi `startViewTransition` quanh điều hướng, không dùng `withViewTransitions`

**Được:** không gọi `startViewTransition` cho điều hướng chỉ đổi query — chắc chắn không chụp ảnh.

**Mất:** phải tự bắt đúng lúc router đã vẽ xong màn mới — đúng việc `withViewTransitions` làm sẵn bằng `afterNextRender`. Hai chỗ giữ một thứ thời điểm.

**Vì sao loại:** móc `onViewTransitionCreated` cho bỏ qua. Từ 2026-11-26 không còn View Transitions nào — quyết định 5.

### Phương án I — Giảm chuyển động: mọi thứ tức thì, như luật hôm nay

**Được:** F63 không đổi, không dấu miễn thứ hai, không token anh em `-duration-reduced`; chuyển cảnh bỏ qua hẳn khi giảm chuyển động, không chụp ảnh vô ích.

**Mất:** người bật giảm chuyển động thấy lớp nổi, hộp thoại bật, tắt cứng như hôm nay — trái lời khuyên của HIG `accessibility` là thay dịch chuyển bằng mờ.

**Vì sao loại:** người dùng chốt mờ 100 ms ngày 2026-11-26.

### Phương án J — Lưới giao diện dựa vào hàm chờ và cơ chế thử lại của Playwright, không tệp style test

**Được:** e2e chạy đúng nhánh giảm chuyển động thật.

**Mất:**

- Mọi phép đo ngay sau một thao tác phải nhớ chờ.
- axe đo giữa lúc mờ thì tính tương phản trên màu đã pha độ mờ — đỏ chập chờn.
- Cổng đỏ ngẫu nhiên là cổng người ta tắt (ADR-0146 phương án B).

**Vì sao loại:** quyết định 10. Nhánh thật có ca riêng.

### Phương án K — Móc test trong mã sản phẩm: thuộc tính trên `<html>` tắt mọi chuyển động

**Được:** một dòng CSS, test nào cũng dùng được, kể cả ngoài Playwright.

**Mất:** mã sản phẩm mang một công tắc chỉ test dùng. Ai đó bật nhầm ở bản production thì không cổng nào thấy.

**Vì sao loại:** tệp style và script của lớp hạ tầng e2e cho cùng kết quả, không chạm mã sản phẩm.

### Phương án L — Token theo bậc tốc độ: thêm `slow`, `slower` cạnh `fast`, `normal`

**Được:** ít token; bảng §12 gọn.

**Mất:** nhiều chỗ dùng chung một bậc. Giảm một chỗ theo quyết định 9 thì hoặc đổi CSS của chỗ đó sang bậc khác, hoặc kéo theo mọi chỗ chung bậc — trái lời người dùng *giảm chính chỗ đó*.

**Vì sao loại:** quyết định 8 mục 2.

### Phương án M — Token hệ số nhân thời lượng của cả mức

**Được:** lùi cả mức bằng một giá trị.

**Mất:** một `calc()` ở mọi chỗ đọc; giảm từng chỗ vẫn cần token riêng; bộ sinh không phát `calc()`.

**Vì sao loại:** lùi cả mức là việc hiếm, giảm từng chỗ là việc chắc gặp.

### Phương án N — Ngưỡng riêng cho chuyển động, ví dụ *không khung nào quá 50 ms*

**Được:** hợp với hoạt cảnh ngắn hơn ba giây.

**Vì sao loại:** người dùng nói *theo ngân sách ADR-0146*. Lặp tương tác ba giây cho đúng cỡ mẫu của ngưỡng cuộn.

### Phương án O — Không ghi LW15: rê nút, rê mục danh sách, núm về mức Nhẹ

**Được:** khớp HIG `motion`; không thêm luật web; bớt chuyển tiếp màu chạy ở mỗi lần rê.

**Mất:** ba chỗ người dùng thấy nhiều nhất trên bản xem trước không còn mức Rõ.

**Vì sao loại:** người dùng chốt ghi luật ngày 2026-11-26 — quyết định 13.

### Phương án P — Lượt thử tay giữ nguyên, chỉ dựa vào phép đo trên máy dev

**Được:** người dùng bớt việc trước khi giao khách.

**Mất:** CPU chậm 4× không làm chậm GPU; GPU tích hợp cũ là rủi ro mà phép đo trên máy dev không thấy.

**Vì sao loại:** người dùng chốt thêm bốn bước — quyết định 14.

## Hệ quả

### Tích cực

- Giao diện có cảm giác người dùng đã thử và chọn, trên component thật.
- Mỗi chỗ đọc token theo vai: giảm một chỗ, hay lùi cả mức về Nhẹ, chỉ là sửa bảng §12 và chạy lại bộ sinh.
- Chuyển động đo được trước khi giao: mỗi chỗ một ô, theo đúng ngưỡng đang có, kèm luật *giảm đúng chỗ*.
- P1, P2 hết cùng lượt.
- Không phụ thuộc mới. `animate.leave` có sẵn trong `@angular/core`; chuyển trang theo phương án F chỉ là CSS và một dịch vụ nghe router.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhánh lệch `main` thêm ở nhiều tệp Core** | `scripts/sinh-token.mjs` và `scripts/tests/fe-gate-f78.test.sh`. `src/FE/src/styles/` — tệp sinh, khối F63. Style và TS dưới `src/FE/src/app/shared/components/`: `button`, `card`, `menu`, `popover`, `combobox`, `date-picker`, `filter`, `tooltip`, `dialog`, `dialog-host`, `toast-host`, `segmented`, `tabs`, `app-shell`, `data-grid`, `skeleton`, `pagination`. `src/FE/src/app/core/` — hàm chuyển trang, `src/FE/src/app/core/theme/theme.service.ts`. `src/FE/e2e/` — tệp style, script, ca, phép đo. `docs/RULES-FE.md` F87. `docs/Design/` §7, §12, spec. Một dòng ở `src/FE/src/app/app.config.ts`. Mỗi lần gộp `main` vào nhánh là xung đột ở đó |
| **Đi ngược HIG ở tương tác lặp thường xuyên** | Người thao tác nhiều — nhập liệu, duyệt danh sách — thấy chuyển động ở mỗi lần rê nút, mục menu. Người dùng nhận cái giá này khi chốt LW15 — quyết định 13 |
| **Hai cơ chế chiều ra** | Người sửa sau phải biết lớp nổi đóng bằng đường nào. Đổi một lớp nổi về `dispose()` trần thì chiều ra mất lặng lẽ, không lỗi nào báo. Chỉ ca *đóng popover và hộp thoại vẫn có chiều ra* bắt được |
| **Phần tử đang ra còn trong DOM** | Ca đếm phần tử ngay sau đóng, harness, mã tìm phần tử theo bộ chọn có thể thấy bản đang ra. `inert` che phần tương tác, không che phần đếm |
| **Hai ngoại lệ bố cục chạy bố cục mỗi khung** | Dự đoán ở bản đầu đúng: bề rộng menu bên nặng nhất mọi ô trên trang trưng bày, nhóm menu bên vượt cả ba lần chạy trên màn thật. Cả hai đã giảm bậc 2 — kích thước đổi tức thì, chỉ còn mờ —, nên hai ngoại lệ hôm nay không còn chỗ dùng |
| **Mức Rõ không còn trọn** | Các chỗ đã giảm — nhóm menu bên cùng vùng *Xem chi tiết* tắt hẳn ở bậc 3; menu bên, nút trong hàng lưới ở bậc 2; núm của `Segmented` và `Tabs`, rê nút, rê thẻ bấm được, toast, hàng lưới hiện lần đầu ở mức Vừa — khác bản xem trước người dùng đã chọn. Khối chuyển trang lần lượt, núm `Segmented`, rê dải nút còn chờ lượt thử tay |
| **Phép đo trên nền nặng chỉ phân định được chi phí lớn** | Quy tắc ba lần chạy chọn ít báo nhầm hơn: chi phí chỉ hiện ở một phần các lần chạy thành *chưa ổn định*, không bắt giảm. Phép đo bỏ sót được những chỗ đó; lượt thử tay trên máy yếu là chỗ duy nhất bắt lại |
| **Chuyển trang chỉ chiều vào** | Trang cũ biến mất tức thì, không mờ ra như bản xem trước. Hàng chính đầu trang trên thẻ thanh đầu (ADR-0172) đổi tức thì trong khi vùng nội dung trượt vào — hai phần của một lần đổi màn không cùng nhịp. Đổi tham số đường dẫn mà router dùng lại component thì khối lần lượt chạy còn phần tử chủ không trượt; lần tải đầu chỉ trượt — ba kiểu cho cùng việc *vào màn* |
| **Phép đo trên màn thật đổi theo nghiệp vụ** | Màn *Người dùng*, *Học sinh* đổi cột, đổi dữ liệu giả là đổi nền của phép đo. Số giữa hai lượt chỉ so được khi màn không đổi; mỗi lần màn đổi nhiều thì đo lại cả bật lẫn nền |
| **Phân định *vượt* cần một nền tắt riêng từng chỗ** | Mỗi ô chạy thêm một biến thể tắt riêng chỗ đó, xen kẽ với lượt bật: thời gian đo gần gấp đôi. Chỗ chưa tắt riêng được thì nền tắt toàn bộ lẫn chi phí của chỗ khác — phân định kém chính xác hơn, báo cáo phải ghi |
| **Đổi theme theo hệ điều hành** | Chế độ `auto`: đổi sáng ↔ tối từ hệ điều hành không chặn được chuyển tiếp — control mang chuyển tiếp màu đổi chậm hơn phần còn lại trong vài trăm mili giây |
| **Phép đo phụ thuộc GPU máy dev** | CPU 4× không làm chậm GPU. Máy vẽ bằng phần mềm — Remote Desktop, máy ảo — trả mỗi khung hoạt cảnh trên thẻ kính bằng CPU. Lối thoát: bật giảm chuyển động của hệ điều hành — chỉ còn mờ 100 ms, rẻ |
| **Phép đo chạy trên Chrome cài trên máy dev** | Chạy ẩn dùng Chrome thật, không trình duyệt Playwright tải về. Chrome tự cập nhật, nên phiên bản dưới phép đo đổi giữa hai lượt mà không ai đổi gì trong repo; số giữa hai lượt khác phiên bản không so thẳng được. Báo cáo lượt phải ghi phiên bản. Máy không cài Chrome thì không chạy được phép đo |
| **Lưới giao diện không chạy chuyển động thật ở lớp A** | Lỗi chuyển động chỉ bắt được ở ca chuyển động riêng. Tệp style test phải giữ khớp phần miễn của F63; F63 đổi mà tệp không đổi thì lớp A đo khác người dùng thấy |
| **Bảng token phình, bộ sinh phức tạp hơn** | Khoảng mười vai nhân thời lượng, đường cong, độ phóng, khoảng trượt, cộng anh em `-duration-reduced`. Thêm cú pháp `cubic-bezier`, thêm quy tắc giảm theo loại — thêm chỗ bộ sinh hỏng mà trông như sạch; canary F78 phải phủ |
| **Mã luật, số ADR chỉ có trên nhánh** | `main` sẽ dùng lại số 0173 và mã F87 cho việc khác |
| **Lệch thủ tục của ADR-0146** | Bước 3 mục *Rút lui nếu sai* của ADR-0146 là cho nền mờ, không cho chuyển động; ADR-0146 không có đường lùi viết sẵn cho quyết định 9. Tới lúc đo, chuyển động trong mã là chuyển động chưa được chứng minh |

### Dấu hiệu quyết định này bắt đầu sai

- Phép đo chuyển động bắt giảm quá nửa số ô: mức Rõ không hợp ngân sách. Đưa người dùng xem lại mức, không giảm tiếp từng chỗ.
- Người dùng hay khách thấy mỏi, chậm khi thao tác nhiều: HIG đúng ở câu *tương tác lặp thường xuyên*. Giảm rê chuột trước.
- Báo lớp nổi nháy hai lần, hai menu chồng nhau khi mở lại nhanh: luật *mở lại khi đang ra* vỡ.
- Báo bấm không ăn ngay sau khi đổi màn: chuyển cảnh nuốt cú bấm. Chuyển trang lùi về phương án F.
- Lớp A chập chờn quanh lớp nổi dù đã có tệp style test: có chuyển động tệp không phủ — FLIP chạy bằng `element.animate()` chẳng hạn.
- Một lớp nổi mới đóng bằng `dispose()` mà không ai thấy chiều ra mất.
- Lượt thử tay trên máy văn phòng yếu thấy giật ở hộp thoại hay chuyển trang dù phép đo đạt.

Một ô vượt không phải dấu hiệu quyết định sai: giảm đúng chỗ là một phần của quyết định.

**Đã chạm ngày 2026-11-26**, lượt đo trên trang trưng bày:

- *Bắt giảm quá nửa số ô* — sáu trên mười một. Người dùng xem lại mức như dấu hiệu đòi, chọn giảm có chọn lọc rồi đo lại trên màn thật — quyết định 9 mục 7. Phép đo trên màn thật mà vẫn bắt giảm quá nửa số ô thì đưa người dùng xem lại mức lần nữa, không đi tiếp thang từng chỗ.
- *Bấm không ăn ngay sau khi đổi màn* — đo được, không chờ báo cáo. Chuyển trang lùi về phương án F — quyết định 5.

### Rút lui nếu sai

1. **Một chỗ:** thang giảm ở quyết định 9 — một dòng nhật ký.
2. **Cả mức về Nhẹ:**
   - `design-expert` đổi giá trị các vai về Nhẹ — trần 150 ms — ở §12, chạy lại bộ sinh. CSS không đổi vì đọc token theo vai.
   - Chiều ra, chuyển trang, ngoại lệ bố cục: thời lượng về 0, hay gỡ theo bước 3.
   - Một ADR ngắn ghi `Hết hoãn` cho ADR-0146, ADR-0149 ([`README.md`](README.md) §5.1).
3. **Gỡ hẳn:**
   - gỡ lời gọi hàm chuyển trang ở `app.config.ts` — một dòng;
   - lớp nổi giữ `detach()`, gỡ hàm `animate.leave`;
   - hộp thoại gỡ điểm chặn đóng;
   - lớp hạ tầng e2e gỡ tệp style.

Không bước nào chạm database, hợp đồng API hay dữ liệu. Chi phí: một lượt `design-expert`, một lượt `frontend-expert`, một lượt `test-engineer`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Có thật:** người dùng thấy giao diện cứng, chọn Rõ sau khi bấm thử trên component thật. **Đã đo 2026-11-26 trên trang trưng bày:** sáu trên mười một ô nặng lên rõ khi bật, View Transitions nuốt cú bấm — *Bối cảnh*. **Đã đo lại trên màn thật cùng ngày:** ca chuyển trang đạt; ô 5, ô 7 vượt cả ba lần chạy, nhiều ô chưa ổn định. **Chưa đo:** trên mã đã theo ba chỗ giảm sau cùng — quyết định 9 mục 7 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — Nhẹ — đủ về kỹ thuật, không đủ về cảm giác người dùng chọn; giữ làm đích lùi. F — chuyển trang không View Transitions — đơn giản hơn; bản đầu loại vì mất trang cũ mờ ra, được chọn sau phép đo |
| 3 | Chi phí vận hành thêm | Phép đo chuyển động chạy lại trên GPU mỗi lượt chạm component có chuyển động, khung hay CSS toàn cục. Tệp style test giữ khớp F63. Hai cơ chế chiều ra phải nhớ. Bảng token, bộ sinh lớn hơn. Không phụ thuộc, không hạ tầng mới |
| 4 | Ai bảo trì | `design-expert`: giá trị, §7, spec. `frontend-expert`: CSS, cơ chế chiều ra, hàm chuyển trang, `ThemeService`, bộ sinh. `test-engineer`: số nền, phép đo chuyển động, tệp style và ca chuyển động. Người dùng: thử tay — quyết định 14 —, lệnh gộp |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*: từng chỗ bằng nhật ký; cả mức bằng bảng token; gỡ hẳn trong một lượt, không dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không: chuyển động là trình bày, không biết tên module hay màn. Nhưng Core trên nhánh mang một mức chuyển động chỉ đúng cho một dự án, như ADR-0170. Ngưỡng hai module của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 không phải câu ở đây: đây là đổi hành vi component Core cho mọi màn dùng nó, không phải mã một module nâng lên Core |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh này; trên `main` các ADR đó giữ nguyên.

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) | Tạm hoãn một phần | **Hoãn:** quyết định 9 vế *chỉ trên `transform` và `opacity`* cùng ngoại lệ có tên *tối đa 150 ms trên một control*, thay bằng quyết định 2 ở đây; dòng thứ ba của bảng *Luật sinh ra*, vế chuyển động. **Nới cho riêng phép đo chuyển động:** cách chạy của bộ đo ở quyết định 11 — trên GPU như ADR-0171. **Còn:** quyết định 9 vế *không `transition: all`* và *hàng, ô của lưới đổi nền không chuyển tiếp*; vế *khối giảm chuyển động toàn cục giữ* — trừ dấu miễn của quyết định 6; quyết định 1–8, 10–13. Ngưỡng của quyết định 3, 4 — đã sửa bởi ADR-0151 — là ngưỡng của cổng ở quyết định 9 |
| [0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) | Tạm hoãn một phần | **Hoãn:** quyết định 6 vế *menu bên đổi giữa 212px và 56px tức thì, không chuyển động bề rộng*; quyết định 8 trọn vẹn — chuyển động không chạm màu, đổi màu khi rê tức thì. **Còn:** mọi phần khác, gồm vế tự thu hẹp dưới khoảng 1100px và nhớ trạng thái |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core kể ở hàng đầu bảng *Tiêu cực*. **Còn:** mọi phần khác; phần hoãn của ADR-0165, ADR-0167, ADR-0168, ADR-0170, ADR-0171, ADR-0172 giữ nguyên |
| [0124](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) | Tạm hoãn một phần | **Hoãn:** quyết định 2 vế *khối CSS toàn cục với tới mọi chuyển động chạy bằng CSS*, cho đúng phần tử mang dấu miễn của quyết định 6 ở đây. **Còn:** mọi phần khác — khối toàn cục vẫn là lưới an toàn cho mọi chuyển động khác, kể cả CSS của CDK |
| [0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md) | Không đổi | Nhịp lớp nổi neo một chủ ở §7; giá trị đổi ở §7 không cần ADR sửa nó |
| [0128](0128-tai-nhap-bo-chay-hoat-anh-khong-bi-lock-chan-luat-f64-review-canh-chua-dung-cong.md) | Không đổi | F64 — `animate.leave` không thuộc gói cấm |
| [0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) | Không đổi | Câu chữ LW4, LW11 và hàng 23, 24 của §1.2 theo ADR này; thêm LW15 theo quyết định 13 — thủ tục thêm luật web của chính `DESIGN.md` §1.1, không sửa ADR-0153 |
| [0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) | Bổ sung | **Thêm:** bốn bước chuyển động vào lượt thử tay của quyết định 4 — quyết định 14 ở đây. **Thu hẹp cách chạy, người dùng chốt 2026-11-26:** quyết định 4 cho chạy có giao diện, hoặc không giao diện với GPU bật; từ ngày đó phép đo kính chỉ chạy không giao diện có GPU — quyết định 9 mục 3 ở đây. **Còn:** mọi phần khác nguyên vẹn, kể cả cách đọc số và ngưỡng. Luật về tổ tiên thẻ kính ở quyết định 2 đứng thêm, không sửa gì của ADR-0171; phép đo chuyển động mượn cách chạy của quyết định 4 |
| [0172](0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) | Không đổi | Khi chuyển trang theo phương án F, hàng chính trên thẻ thanh đầu đổi tức thì, chỉ vùng nội dung có chiều vào; hàng chính dời chỗ qua 600px không chạy chuyển động vào |
| [0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) | Không đổi | Ngưỡng đổi trang, cách tạo cuộn |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-26. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), dòng F87 ở [`../RULES-FE.md`](../RULES-FE.md), dòng trạng thái của ADR-0016, ADR-0146, ADR-0149. **Lượt ghi trả lời cùng ngày sửa thêm:** dòng F63 ở [`../RULES-FE.md`](../RULES-FE.md), hàng F63 ở [`../wiki-core/fe/ly-do/RULES-FE.md`](../wiki-core/fe/ly-do/RULES-FE.md), dòng trạng thái của ADR-0124, ADR-0171, dòng nhật ký *Luật web LW15*.

**Lần sửa thứ ba sửa thêm:** các dòng nhật ký *Giảm …* và *Chuyển trang lùi về phương án F*, §4.1 và §4.6 của [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md). **Lần sửa thứ tư sửa thêm:** ba dòng nhật ký *Giảm …* sau lượt đo trên màn thật. Ô trạng thái ở §4.6 của tệp quy ước đó đã thành `✅` theo lần đọc mã 2026-11-26, không do lượt này sửa.

**Thứ tự:** `design-expert` → `test-engineer` lấy số nền → `frontend-expert` → `test-engineer` đo, ca → giảm theo thang → `core-reviewer` FE.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| §7 theo luật cũ: `docs/Design/DESIGN.md:309`, `docs/Design/DESIGN.md:314`, `docs/Design/DESIGN.md:322`, `docs/Design/DESIGN.md:327`, `docs/Design/DESIGN.md:331`, `docs/Design/DESIGN.md:335`; §9.2 `docs/Design/DESIGN.md:369`; LW11 `docs/Design/DESIGN.md:45`; hàng 23, 24 của §1.2 `docs/Design/DESIGN.md:92`, `docs/Design/DESIGN.md:93` | §7 theo quyết định 2–7; §9.2, LW11, hàng 23, 24 theo đó; LW15 ở §1.1 và §1.2 theo quyết định 13; §11 một dòng lịch sử | Lượt kế tiếp | `design-expert` |
| Token chuyển động theo bậc: `docs/Design/DESIGN.md:923` tới `docs/Design/DESIGN.md:933`; cú pháp đường cong `docs/Design/DESIGN.md:442` | Token theo vai, quyết định 8; cú pháp `cubic-bezier`, quy tắc giảm theo loại ở §12.1 | Cùng lượt | `design-expert`; bộ sinh, canary F78: `frontend-expert` |
| Spec ghi tức thì hay chỉ mờ: `docs/Design/Components/Toast.md:126`, `docs/Design/Components/Dialog.md:140`, `docs/Design/Components/AppShell.md:165` và các spec ở mục bàn giao | Trỏ về §7 theo quyết định 2–5 | Cùng lượt | `design-expert` |
| Bốn lượt thi công xong 2026-11-26; chuyển trang đã theo phương án F: `src/FE/src/app/core/navigation/chuyen-trang.ts`, chuỗi `export function provideChuyenTrang()`; `src/FE/src/app/app.config.ts`, chuỗi `provideChuyenTrang(),`. Khối mang dấu chuyển trang đã mang kèm `data-core-fade`: `chuyen-trang.ts` cùng thư mục, chuỗi `el.setAttribute(DAU_MO_SAN, '');` — đọc 2026-11-26 | Mã theo ba chỗ giảm sau lượt đo trên màn thật — ô 5, ô 7, ô 10 ở quyết định 9 mục 7 —, chạy lại bộ sinh theo giá trị `design-expert` ghi ở §12 | Lượt kế tiếp | `frontend-expert` |
| Đo lại hai lượt trên màn thật 2026-11-26, lượt hai chạy ẩn — *Bối cảnh*. Ca chuyển trang đạt; phép đo kính chạy ẩn đạt; ô 5 sang bậc 3 | Mã theo bậc 3 của ô 5 — `frontend-expert` sau khi `design-expert` sửa §12. Đo bù ô 10 *Người dùng* lúc máy rảnh, không lượt test nặng song song | Lượt kế tiếp | `frontend-expert`; đo: `test-engineer` |
| Tệp kết quả chung của phép đo trên màn thật mất số giữa lần chạy thứ hai và thứ ba, chưa rõ vì sao | Mỗi lần chạy ghi tệp riêng — quyết định 9 mục 3; tìm nguyên nhân mất số | Trước lượt đo bù | `test-engineer` |
| Ô 6b `Tabs`, ô 9b thẻ bấm được chưa phải ô đo — chưa màn thật nào dùng | Vào bộ đo khi màn thật đầu tiên dùng — quyết định 9 mục 3 | Lượt chạm màn đó | `test-engineer` |
| Khối F63 không có dấu miễn thứ hai — neo ở *Bối cảnh*. Dòng F63 đã mang vế dấu miễn: `docs/RULES-FE.md:75` | Khối CSS theo quyết định 6 | Cùng lượt thi công | `frontend-expert` |
| Lưới giao diện chạy chuyển động thật dưới giảm chuyển động — neo ở *Bối cảnh* | Tệp style, ca chuyển động theo quyết định 10; gỡ script `document.startViewTransition` nếu đã thêm | Cùng lượt thi công | `test-engineer` |
| Hai số nền 2026-11-26 đều đạt: F82 — `docs/RULES-FE.md:96`; phép đo kính — hàng *Số nền phép đo kính* ở *Bối cảnh*. Sau thi công, cùng ngày: F82 bốn ô đạt, đổi trang 394 ms; kính đạt | Chạy lại sau mỗi lượt chạm chuyển động — quyết định 9 mục 2 | Mỗi lượt | `test-engineer`, `frontend-expert` |
| Lượt thử tay máy yếu chỉ kiểm kính | Thêm bốn bước theo quyết định 14 | Sau phép đo chuyển động, trước khi giao khách | Người dùng |

## Liên quan

- [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) — ngân sách, cách đo.
- [ADR-0170](0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md), [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md), [ADR-0172](0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) — cùng đợt Pastel.
- [ADR-0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md) — nhịp lớp nổi neo một chủ.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) §7, §12 — luật và giá trị.
- [`../RULES-FE.md`](../RULES-FE.md) F63, F64, F79, F82, F87.
