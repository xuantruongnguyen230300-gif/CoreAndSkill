---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Lộ trình thi công Core BE — tổng thể

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20). `src/BE` đã có trên đĩa, nên một phần lộ trình dưới đây **đã chạy rồi**.
>
> 🛑 Bảng lộ trình dưới đây **vẫn là kế hoạch, không phải bảng tiến độ**: chưa ai đối chiếu từng pha với code, nên đừng đọc một ô nào ở đây như bằng chứng pha đó đã xong. Pha nào thật sự xong thì kiểm bằng cách mở `src/BE` ra so. `verified:` giữ `chua-doi-chieu`.
>
> Các file `be/01-…18-…` trả lời *"một Core BE tốt gồm gì và vì sao"*. Thư mục này trả lời *"làm theo thứ tự nào, và mỗi bước xong thì có gì chạy được"*. Bản đối xứng phía FE: [`../../fe/trien-khai/00-lo-trinh-tong-the.md`](../../fe/trien-khai/00-lo-trinh-tong-the.md).

---

## 1. Năm pha

| Pha | Tên | Xong thì có gì **chạy được** |
| --- | --- | --- |
| **B0** | Nền móng | Năm project dựng xong với đúng chiều tham chiếu; một endpoint thử trả envelope đúng khuôn cho cả nhánh thành công lẫn nhánh lỗi; thiếu một giá trị cấu hình bắt buộc thì app **không khởi động**; ArchTest đã chạy và đã từng đỏ |
| **B1** | Dữ liệu, đơn vị, danh tính | Database dựng từ trống bằng runbook; lệnh bootstrap dựng hai đơn vị và hai tài khoản đầu tiên qua service tạo đơn vị dùng chung; đăng nhập bằng cookie chạy thật qua HTTP; card `auth.md` (trừ §10) và `profile.md` chạy đúng như đã khai; mọi bảng dữ liệu mang cột đơn vị và bộ lọc đơn vị đã bật; app từ chối khởi động khi DB lệch model |
| **B2** | Phân quyền, menu, bảo mật biên | Card `users.md`, `roles.md`, `permissions.md`, `meta-menu.md` và `auth.md` §10 chạy đúng như đã khai; 403 bắn đúng chỗ; CSRF và rate limit chặn thật, chứng minh bằng test |
| **B3** | Vận hành | Nhật ký kiểm toán ghi được; chỉ số và health check phản ánh đúng trạng thái; triển khai và quay lui đi theo đúng thứ tự ở [`../18-trien-khai-va-van-hanh.md`](../18-trien-khai-va-van-hanh.md); card `tenants.md` (gồm endpoint khôi phục quản trị đơn vị) và `client-errors.md` chạy đúng như đã khai; tạo một đơn vị mới chạy lại được nhiều lần |
| **B4** | Tệp, nhập/xuất, thông báo | Đính kèm tệp và tải lại được có kiểm quyền; xuất danh sách theo bộ lọc đang xem; một sự kiện nghiệp vụ sinh thông báo tới đúng người nhận qua Outbox |

Mỗi pha một file: [`01-b0-nen-mong.md`](01-b0-nen-mong.md) · [`02-b1-du-lieu-don-vi-danh-tinh.md`](02-b1-du-lieu-don-vi-danh-tinh.md) · [`03-b2-phan-quyen-va-bien.md`](03-b2-phan-quyen-va-bien.md) · [`04-b3-van-hanh.md`](04-b3-van-hanh.md) · [`05-b4-tep-nhap-xuat-thong-bao.md`](05-b4-tep-nhap-xuat-thong-bao.md)

---

## 2. Thứ tự này đến từ đâu

Không phải thứ tự ưu tiên mà là **thứ tự phụ thuộc**, lấy từ đồ thị ở [`../01-core-components.md`](../01-core-components.md) §4. Năm pha chỉ là cách cắt đồ thị đó thành những lát mà mỗi lát kết thúc bằng một thứ chạy được.

Ba quyết định về thứ tự, mỗi cái đều có thể làm khác và đều tốn giá nếu làm khác:

| Quyết định | Vì sao |
| --- | --- |
| **ArchTest bật từ B0, không để cuối** | Bộ test viết sau khi code xong sẽ được viết cho khớp code hiện có — nó xác nhận hiện trạng thay vì ép luật. [`../01-core-components.md`](../01-core-components.md) §4 nói thẳng điều này |
| **Multi-tenant nằm ở B1, không phải pha cuối** | Cột đơn vị áp cho **mọi** bảng dữ liệu và bộ lọc gắn một lần khi dựng model ([`../../../database/schema-core.md`](../../../database/schema-core.md) §3.7, [`../17-multi-tenant.md`](../17-multi-tenant.md) §6). Thêm sau nghĩa là viết lại schema và rà lại từng truy vấn đã viết |
| **Phân quyền sau danh tính, trước menu** | Menu động lọc theo quyền, nên nó chỉ kiểm chứng được khi đã có quyền thật ([`../01-core-components.md`](../01-core-components.md) §4) |

```text
B0 ──► B1 ──► B2 ──► B3 ──► B4
 └──────┴──────┴──────┴──────┴──► ArchTest + cổng tài liệu (chạy từ B0)
```

---

## 3. Nguyên tắc chi phối cả năm pha

| Nguyên tắc | Nghĩa cụ thể |
| --- | --- |
| **Mỗi pha kết thúc bằng thứ chạy được** | Không phải "một solution đầy project". Định nghĩa hoàn thành của mỗi pha là một hành vi kiểm được qua HTTP hoặc qua một lệnh |
| **Luật có cổng cùng lúc với luật** | Luật chưa có cổng vẫn là dòng ở bảng luật, mang `🕳️` ([`../../../RULES.md`](../../../RULES.md)), không nằm trong đầu người viết |
| **Chỉ dựng thứ thuộc Nhóm A** | Thành phần Nhóm B ([`../01-core-components.md`](../01-core-components.md) §2) chỉ dựng khi ngưỡng chạm. Năm pha này **không** bao gồm chúng |
| **Hợp đồng trước code** | Endpoint nào có người dùng thật thì card ở [`../../../contracts/`](../../../contracts/) phải xong trước — FE làm song song theo card đó |

---

## 4. Quan hệ với lộ trình FE

Hai lộ trình chạy song song được. Trước khi endpoint thật có, FE dùng dữ liệu giả theo card hợp đồng. Các ràng buộc:

| FE | Cần gì từ BE | Vì sao |
| --- | --- | --- |
| **F0** | Endpoint thử của B0, trả cả nhánh thành công lẫn nhánh lỗi | Nghiệm thu F0 gọi một endpoint lỗi thật để kiểm envelope và chuỗi interceptor — dữ liệu giả không chứng minh được việc đó |
| **F2** | B2 đã xong (đăng nhập, phân quyền, menu) | Đóng pha cần phiên, quyền và menu chạy thật |
| **F3** (màn người dùng, vai trò, phân quyền) | Endpoint người dùng, vai trò và phân quyền của B2 chạy thật | Cùng lý do |
| Khu quản trị đơn vị phía FE | B3 đã xong | Card `tenants.md` thuộc B3 |

---

## 5. Sau B4 — module mẫu ở dự án hạ nguồn đầu tiên

Module mẫu **không** nằm trong repo Core: nó được dựng ở dự án hạ nguồn đầu tiên dùng Core — [`../../../adr/0032-module-mau-o-du-an-ha-nguon.md`](../../../adr/0032-module-mau-o-du-an-ha-nguon.md).

**Định nghĩa hoàn thành:**

- Một module nghiệp vụ chạy trong dự án hạ nguồn, lắp vào host theo ranh giới ở [`../../../kien-truc-core-module.md`](../../../kien-truc-core-module.md), **không** sửa code Core để lắp được. Cần sửa Core thì đi thủ tục ở [`../01-core-components.md`](../01-core-components.md) §6.
- Module có schema và migration của riêng nó, cấp khoá quyền qua `IPermissionCatalogSource`, và ArchTest của Core chạy trên solution đó vẫn xanh.
- Skill scaffold module được viết **từ** module đó, ở dự án hạ nguồn, rồi mới đưa về Core.

---

## 6. Việc ngoài năm pha

Việc đã chốt nhưng không thuộc đồ thị phụ thuộc của năm pha — chen vào lúc nào cũng được, không chặn pha nào.

| Việc | Xong thì có gì **chạy được** | Lượt | Quyết định |
| --- | --- | --- | --- |
| Pha 5 của đợt NXT — tính năng BE trong TK-D6 | Chế độ xem đã lưu và bố cục cột đọc ghi được ở máy chủ; xuất người dùng theo cột đang xem | Bốn lượt, chia tệp ở [`06-nxt-pha-5-tinh-nang-be.md`](06-nxt-pha-5-tinh-nang-be.md) §4 | [ADR-0134](../../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) · [ADR-0135](../../../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) |
| OpenAPI + Scalar ở Development | Chạy BE từ IDE mở trang Scalar liệt kê mọi endpoint; ở môi trường khác hai đường tài liệu ra 404 — cặp test S29 xanh; mọi action khai kiểu phản hồi, ArchTest R11 xanh | Lượt 1: gói, đăng ký, test S29, profile chạy. Lượt 2 — và 3 nếu cần: khai kiểu theo nhóm controller, ArchTest R11 ở lượt cuối | [ADR-0118](../../../adr/0118-openapi-sinh-bang-goi-cua-aspnetcore-xem-thu-bang-scalar-chi-o-development-ide-mo-trang-scalar-bo-cong-http.md) quyết định 4 |

---

## 7. Đọc tiếp

| Câu hỏi | File |
| --- | --- |
| Core gồm những thành phần nào, cái nào Nhóm A cái nào Nhóm B | [`../01-core-components.md`](../01-core-components.md) |
| Năm project và chiều tham chiếu | [`../../../kien-truc-core-module.md`](../../../kien-truc-core-module.md) §2 |
| Toàn bộ luật kèm cột ép bằng gì | [`../../../RULES.md`](../../../RULES.md) |
| Lộ trình FE | [`../../fe/trien-khai/00-lo-trinh-tong-the.md`](../../fe/trien-khai/00-lo-trinh-tong-the.md) |
