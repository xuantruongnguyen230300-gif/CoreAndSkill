---
kind: tham-chieu
scope: core
verified: chua-doi-chieu
---

# Lý do, bẫy, ví dụ mở rộng — `RULES-FE.md`

> File này giữ **bối cảnh của ô *Ép bằng gì*** — phép thử đã chạy, phần ngoài tầm, điểm mù, neo của cơ chế — của từng hàng ở [`../../../RULES-FE.md`](../../../RULES-FE.md);
> câu luật, mức, tên cổng và trạng thái ở đó. Số mục ở đây **trùng số §** của file luật, mỗi hàng mang **mã luật**;
> mã không có gì dời thì không có hàng. Tách theo luật D38, để bộ luật luôn đọc của agent ở dưới ngưỡng D36.

---

## 7. Luật Frontend

| Mã | Bối cảnh của ô *Ép bằng gì* |
| --- | --- |
| F63 | Năm điểm tầng 2 của bộ đo Fiori từng đo khối này gỡ cùng tầng 2 (ADR-0143 quyết định 9 bước 6) — chưa có cổng thay. `src/FE/e2e/trung-bay/chi-bao-cho-lap.spec.ts` đo ba chỉ báo chờ dưới `reducedMotion: 'reduce'`, chưa đối chiếu như cổng của vế *phần tử mang `data-core-loop` được miễn*. Vế dấu `data-core-fade`, chỉ trên nhánh dự án (ADR-0173 quyết định 6; nơi gắn và lệnh rà ở `quy-uoc/fe-ui-conventions.md` §4.6): ca *nhánh giảm chuyển động* trong các ca chuyển động riêng của ADR-0173 quyết định 10 là phép kiểm động khi có; tới lúc đó chỉ review |
| F64 | Ngoài tầm rào, chưa có cổng: (1) cài lại gói — sửa `package.json` và lock; hợp lệ khi kèm ADR, không kèm thì người duyệt PR canh, vì hai tệp đó cùng `src/FE/src/app/app.config.ts` nằm ngoài `core-paths`; (2) một gói mới phụ thuộc cứng vào `@angular/animations` kéo nó về mà `package.json` của app không đổi — người thêm gói hay làm lượt nâng chạy `npm ls @angular/animations` (ADR-0128 *Điều kiện xét lại* 2); (3) `npm install` ở chế độ cài thật có ghi lại mục vào lock không — chưa đo, lượt gỡ chỉ chạy `npm ci`; (4) import trong spec (`ng test`) và trong e2e — chưa thử. Lệnh tự rà mã, PASS khi không in gì (đối chiếu 2026-11-09: không in gì): `grep -rl -e 'platform-browser/animations' -e '@angular/animations' src e2e`, chạy trong `src/FE` |
| F68 | Cơ chế ✅ CÓ THẬT (đối chiếu 2026-11-11): tệp tuyến `src/FE/src/app/trung-bay.routes.ts`, chuỗi `export const TRUNG_BAY_ROUTES: Routes = [`; bản rỗng `src/FE/src/app/trung-bay.routes.production.ts`, chuỗi `export const TRUNG_BAY_ROUTES: Routes = [];`; `src/FE/angular.json`, chuỗi `"with": "src/app/trung-bay.routes.production.ts"`, chỉ trong cấu hình `production`; `src/FE/src/app/app.routes.ts`, chuỗi `...TRUNG_BAY_ROUTES,` đứng trước nhánh khung. Hai lệnh kiểm chạy sau build `production` ngày 2026-11-10: lệnh 1 không in gì, lệnh 2 in đúng `src/app/trung-bay.routes.ts`; chạy lại 2026-11-11 trên cùng `dist/`, cùng kết quả. Hai lệnh chỉ phủ JS — nay phủ cả chữ của trang: chữ viết thẳng trong template, nằm trong chunk của trang, không ở tệp dịch (dòng 2026-11-11 *Trang trưng bày viết chữ thẳng* ở [`adr/nhat-ky-quyet-dinh.md`](../../../adr/nhat-ky-quyet-dinh.md); miễn trừ có tên ở **F8**). Đối chiếu 2026-11-11: `grep -c trungBay src/FE/public/i18n/vi.json` in `0` |
| F82 | Lượt 2026-11-26 của `test-engineer`, trên mã trước đợt chuyển động của ADR-0173 — số nền của ADR-0173 quyết định 9 mục 1. **Cuộn bánh xe:** các ô cổng — cỡ 20, 50, 100 ở CPU 1×, cỡ 20 ở CPU 4× — đạt, trung vị 16,7 ms, p95 tối đa 16,8 ms, khung rơi 0–1; cỡ 20 ở CPU 4× có một lượt 9 khung rơi, trung vị vẫn 1. Hai ô chỉ ghi, không chặn: cỡ 50 ở CPU 4× rơi 4 khung; cỡ 100 ở CPU 4× p95 50 ms, rơi 56 khung. **Ca đo sửa trước lượt đó, chỉ ở tệp test** `src/FE/e2e/hieu-nang/luoi.hieu-nang.ts`, vì hai nguyên nhân: bộ chọn hàng đếm cả trang, lẫn lưới thứ hai mà `a4abe74` thêm vào trang trưng bày — nay thu về lưới đang đo, chốt khớp đúng một lưới ở `async function chotLuoiDo(page: Page)`; `chiConLuoi` không gỡ hàng mẫu thừa trong `#data-grid`, bánh xe cuộn cả trang làm lưới trượt khỏi con trỏ — nay hàm gỡ chúng, kèm chốt con trỏ nằm trên vùng cuộn, chuỗi `document.elementFromPoint(`. **Điều kiện:** thêm hàng mẫu mới vào mục `#data-grid` của trang trưng bày thì ca cuộn phụ thuộc `chiConLuoi` — hàm phải gỡ được hàng đó, không thì lưới lại trượt khỏi con trỏ. Tệp kết quả của bộ đo nằm ngoài git, chỉ giữ lượt chạy cuối |
