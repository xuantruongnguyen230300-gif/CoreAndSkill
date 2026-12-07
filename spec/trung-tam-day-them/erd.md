---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# `trung-tam-day-them` — ERD toàn bộ nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Mô hình dữ liệu dự kiến; chưa có bảng nào. Quy ước bám [`schema-core.md`](../../docs/database/schema-core.md) §1–3; luật E5 (cấm FK xuyên schema), M3 (unique gồm `tenant_id`), E25 (collation tiếng Việt) ở [`RULES-BE.md`](../../docs/RULES-BE.md).
>
> **Một nguồn.** Tệp này chỉ vẽ **khoá và quan hệ** và nêu quy ước chung. **Cột chi tiết, ràng buộc, unique của từng bảng nằm ở tệp menu sở hữu bảng** (§3). Tổng quan dự án, câu hỏi còn mở: [`README.md`](README.md).

## 1. Quy ước chung của mọi bảng

- **Schema** `trung_tam` (Q-29 đã chốt, [ADR-0167](../../docs/adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md)). Tên bảng, cột `snake_case`; bảng số ít. Bảng `class`, `class_schedule`, `class_fee`, `class_session` và cột `class_id` **giữ nguyên tên**; ràng buộc đặt tên: không trường JSON, thuộc tính, input Angular hay biến nào tên trơn `class` — dùng `classId`, `className` hay tên có tiền tố (README §8 mục F).
- **`id`** `uuid` NOT NULL, **UUID v7 ứng dụng sinh**, không `DEFAULT`; PK `pk_<bảng>`.
- **`tenant_id`** `uuid` NOT NULL — **id trần, KHÔNG foreign key** tới `core.tenant` (bảng module, luật E5); ứng dụng điền từ phiếu xác thực, không bao giờ `UPDATE`. Lược khỏi sơ đồ cho gọn.
- **Năm cột kiểm toán**: `created_at`, `created_by`, `updated_at`, `updated_by`, `is_deleted` (xoá mềm, `NOT NULL DEFAULT false`) — schema-core §3.2. Mọi bảng đều mang đủ; tệp menu không liệt kê lại.
- **Khoá ngoại giữa các bảng của chính dự án** (cùng schema `trung_tam`) là FK thật, tên `fk_<bảng>_<cột>`. Tham chiếu sang `core` (người dùng) là cột id trần, không FK.
- **Thời điểm** `timestamptz` UTC; **ngày** `date`; **giờ trong ngày** `time`. **Tiền** `numeric(18,0)` (đồng, không lẻ — chốt 21/11/2026, Q-24).
- **Cột chữ tiếng Việt người dùng nhập và sắp xếp theo** (họ tên, tên môn/lớp) mang collation `core.vi_vn` (E25). Độ dài `varchar(n)` ở tệp menu là **đề xuất khởi điểm** (schema-core §3.5), chốt khi thi công (Q-24, phần còn mở).
- **Unique** trên bảng có `tenant_id` gồm `tenant_id` (M3) và có mệnh đề `WHERE is_deleted = false` (hậu tố `_active`, schema-core §3.3); tên index/ràng buộc theo schema-core §2.2, ≤ 63 byte. **Ngoại lệ có chủ ý:** unique của `receivable.reference_code` (`ux_receivable_tenant_reference_code`) **không** có mệnh đề lọc xoá mềm, để mã của khoản đã xoá không được cấp lại (HP-BR-10; Q-26, ADR-0167).
- **Giá trị liệt kê** lưu `varchar` kèm ràng buộc `ck_<bảng>_<cột>`; mã tiếng Anh, nhãn tiếng Việt do spec màn khai.
- **Đa đơn vị:** truy vấn thô tự lọc `tenant_id` — [`17-multi-tenant.md`](../../docs/wiki-core/be/17-multi-tenant.md) §5, §8. Đặc biệt quan trọng cho 📐 đầu nhận ngân hàng **không có phiếu xác thực** (Q-28).

## 2. ERD

Chỉ khoá: `PK` khoá chính, `FK` khoá ngoại, `UK` cột có ràng buộc duy nhất mang ý nghĩa nghiệp vụ. Ghi chú 📐 = chừa chỗ cho giai đoạn ngân hàng, **cột có mặt từ bản đầu** (nullable hoặc sinh sẵn), chưa có chức năng dùng.

```mermaid
erDiagram
    %% Danh mục
    subject ||--o{ class : "môn của"
    subject ||--o{ teacher_subject : "được dạy bởi"
    teacher ||--o{ teacher_subject : "dạy môn"
    teacher |o--o{ class : "phụ trách"

    %% Lớp
    class ||--o{ class_schedule : "có lịch"
    class ||--|{ class_fee : "có mức học phí (tối thiểu 1)"
    class ||--o{ enrollment : "có ghi danh"
    class ||--o{ class_session : "có buổi học"

    %% Học sinh, ghi danh, điểm danh
    student ||--o{ enrollment : "được ghi danh"
    class_session ||--o{ attendance : "gồm"
    enrollment ||--o{ attendance : "được điểm danh"

    %% Tiền
    enrollment ||--o{ receivable : "phát sinh theo tháng"
    receivable ||--o{ payment : "được thu bởi"

    student {
        uuid id PK
    }
    teacher {
        uuid id PK
        uuid user_id "📐 id tran toi core.app_user, khong FK, co the trong (Q-01)"
    }
    subject {
        uuid id PK
    }
    teacher_subject {
        uuid id PK
        uuid teacher_id FK
        uuid subject_id FK
    }
    class {
        uuid id PK
        uuid subject_id FK
        uuid teacher_id FK "co the trong"
    }
    class_schedule {
        uuid id PK
        uuid class_id FK
    }
    class_fee {
        uuid id PK
        uuid class_id FK
    }
    enrollment {
        uuid id PK
        uuid student_id FK
        uuid class_id FK
    }
    class_session {
        uuid id PK
        uuid class_id FK
    }
    attendance {
        uuid id PK
        uuid session_id FK
        uuid enrollment_id FK
    }
    receivable {
        uuid id PK
        uuid enrollment_id FK
        varchar reference_code UK "ma tham chieu duy nhat, co tu ban dau, dung cho 📐 chuyen khoan"
    }
    payment {
        uuid id PK
        uuid receivable_id FK
        varchar source "cash | bank_transfer | adjustment, co tu ban dau"
        varchar external_txn_id UK "📐 ma giao dich ngoai, duy nhat khi co"
        jsonb raw_payload "📐 du lieu goc ngan hang"
    }
```

### Số lượng của quan hệ

| Quan hệ | Số lượng |
| --- | --- |
| Môn học → Lớp học | 1 – N (mỗi lớp đúng một môn) |
| Giáo viên → Lớp học | 0..1 – N (mỗi lớp **không hoặc một** giáo viên — Q-02) |
| Giáo viên ↔ Môn học | N – N qua `teacher_subject` (Q-03) |
| Lớp học → Lịch học | 1 – N |
| Lớp học → Học phí lớp | 1 – N (mỗi lớp **ít nhất một** mức) |
| Học sinh → Ghi danh; Lớp học → Ghi danh | 1 – N; học sinh ↔ lớp là N – N qua ghi danh |
| Lớp học → Buổi học | 1 – N |
| Buổi học → Điểm danh; Ghi danh → Điểm danh | 1 – N; mỗi cặp (buổi, ghi danh) tối đa một dòng |
| Ghi danh → Khoản phải thu | 1 – N (mỗi tháng tối đa một) |
| Khoản phải thu → Giao dịch thu | 1 – N (tách khoản khỏi giao dịch) |

## 3. Thực thể → menu sở hữu

Mỗi bảng có **đúng một** menu sở hữu: tệp đó giữ bảng cột chi tiết, ràng buộc, unique, quy tắc suy ra của bảng. Menu khác chỉ trỏ đường.

| Thực thể (bảng `trung_tam.`) | Menu sở hữu | Cột chi tiết ở |
| --- | --- | --- |
| `student` | Học sinh | [`hoc-sinh/business-rules.md`](hoc-sinh/business-rules.md) §Dữ liệu |
| `teacher`, `teacher_subject` | Giáo viên | [`giao-vien/business-rules.md`](giao-vien/business-rules.md) §Dữ liệu |
| `subject` | Môn học | [`mon-hoc/business-rules.md`](mon-hoc/business-rules.md) §Dữ liệu |
| `class`, `class_schedule`, `class_fee` | Lớp học | [`lop-hoc/business-rules.md`](lop-hoc/business-rules.md) §Dữ liệu |
| `enrollment` | Ghi danh | [`ghi-danh/business-rules.md`](ghi-danh/business-rules.md) §Dữ liệu |
| `class_session`, `attendance` | Điểm danh | [`diem-danh/business-rules.md`](diem-danh/business-rules.md) §Dữ liệu |
| `receivable`, `payment` | Học phí | [`hoc-phi/business-rules.md`](hoc-phi/business-rules.md) §Dữ liệu |
| (không bảng riêng) | Trang chủ doanh thu (thay Báo cáo nhanh, 27/11/2026) | [`trang-chu/business-rules.md`](trang-chu/business-rules.md) — chỉ đọc từ các bảng trên; định nghĩa số liệu ở [`bao-cao/business-rules.md`](bao-cao/business-rules.md) |

## 4. Giai đoạn ngân hàng 📐 — cột chừa sẵn

Không có bảng mới cho giai đoạn ngân hàng ở bản đầu; chỉ **cột** có mặt ngay để khỏi đổi cấu trúc sau (mô tả đầy đủ ở [`hoc-phi/business-rules.md`](hoc-phi/business-rules.md)):

| Cột | Bảng | Dùng cho |
| --- | --- | --- |
| `reference_code` (UK) | `receivable` | Mã tham chiếu duy nhất (ngẫu nhiên, 8 ký tự — Q-26, README §8 mục F), làm nội dung chuyển khoản để đối chiếu |
| `source` | `payment` | Nguồn giao dịch: `cash` · `bank_transfer` · `adjustment` |
| `external_txn_id` (UK khi có) | `payment` | Mã giao dịch ngoài duy nhất — chống ghi trùng khi ngân hàng gửi lại cùng thông báo |
| `raw_payload` | `payment` | Dữ liệu gốc (JSON) ngân hàng gửi, lưu nguyên |
| `user_id` | `teacher` | Gắn giáo viên với tài khoản đăng nhập (Q-01), id trần không FK |

Chỗ mô hình có thể phải đổi khi làm giai đoạn này (không làm ở bản đầu): giao dịch ngân hàng không khớp mã cần `payment.receivable_id` được trống (Q-27); khoá duy nhất của `external_txn_id` có thể cần thêm nhà cung cấp (Q-30).
