---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — giả định và câu hỏi gốc của Pha 3, 4, 5 (kho vật tư, thu mua – thu hoạch, kho nông sản)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Module `nong-nghiep`. Tệp này là **nguồn duy nhất** của các nhãn `⏳ P3-Qnn`, `⏳ P4-Qnn`, `⏳ P5-Qnn` trong spec các menu kho, thu mua, thu hoạch. Mỗi câu: câu hỏi ngắn, **giả định chọn** (đề xuất mặc định đơn giản nhất, kèm lý do), phương án khác, câu này chặn gì. Nghiệp vụ đã **thấy trực tiếp** ở hệ thống nguồn VNPT Green (đọc giao diện, chỉ đọc, 27/11/2026) ghi `(đọc từ giao diện)`; giao diện nguồn cho thấy tên trường, tên nút, trạng thái, không cho thấy luật tính.
>
> **Mức ưu tiên cũ:** 🔴 chặn thiết kế dữ liệu hoặc nhiều menu · 🟠 chặn một menu · 🟡 chi tiết. Từ 28/11/2026 không câu nào chặn thi công vì mọi câu còn mở dùng giả định.

## Quyết định người dùng 28/11/2026

| # | Quyết định | Câu liên quan |
| --- | --- | --- |
| 1 | **Gộp lõi** kho/tồn/chứng từ, **tách cấu hình** theo loại hàng; giao diện vẫn hai nhóm menu | P3-Q01 |
| 2 | **Nông hộ tự đăng nhập trên web**: tài khoản loại "Nông hộ" tạo yêu cầu cấp phát vật tư và yêu cầu bán hàng, xem trạng thái của mình, thấy phiếu thu mua của mình; quyền dữ liệu theo nông hộ là giả định đơn giản nhất | P3-Q27…Q30, P4-Q17…Q19 |
| 3 | **Chỉ lĩnh vực Trồng trọt** ở bản đầu | danh mục vật tư, vườn |
| 4 | Một module `nong-nghiep` cho cả sáu pha ([ADR-0176](../../../docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)); Ghi sổ, số chứng từ (bộ đếm riêng của module) và chống âm kho cần một ADR dự án ở Pha 3 — đầu vào ở `_chung-kho/business-rules.md` mục 7; "Xuất cho DNLK" và "Chờ duyệt kho nhận" nằm trong cùng đơn vị, không xuyên đơn vị; thông báo chỉ trong ứng dụng | P5-Q08 |
| 5 | **Mọi câu còn mở lấy đề xuất mặc định đơn giản nhất**, ghi rõ là giả định (nhãn `⏳`), xem lại khi thử tay | mọi câu còn lại |

## Quyết định người dùng 02/12/2026

| # | Quyết định | Câu liên quan |
| --- | --- | --- |
| 1 | **Giữ cấm sửa giá đợt sau khi chốt kế hoạch thu mua.** Vì vậy **chốt bị từ chối khi còn đợt chưa có đơn giá** (đợt vẫn lưu được khi chưa có giá) | P4-Q01 |
| 2 | **Tệp đính kèm:** mỗi tệp tối đa 50 MB (không tính tổng), tối đa 10 tệp mỗi chứng từ, **một bộ loại tệp chung** cho mọi chứng từ kho và phiếu thu mua, kể cả điều chuyển nông sản | KHO-BR-23; P3-Q33, P3-Q34 còn mở |
| 3 | **Kiểm kê không thêm dòng ngoài sổ:** mỗi dòng phải khớp một dòng tồn hiện hành khác 0 của kho | VTKK-BR-06 |

## Quyết định người dùng 04/12/2026

| # | Quyết định | Câu liên quan |
| --- | --- | --- |
| 1 | **Đóng cả câu P4-Q01** (không chỉ vế giá): giả định chọn và các đề xuất còn treo của câu thành luật — lưu kế hoạch không đợt; sau chốt chỉ sửa được ghi chú; xoá kế hoạch như `KHTM-AC-02.5`, `02.6` | P4-Q01 |
| 2 | **Đơn giá kế hoạch `0` là CHƯA có giá**: không chốt được kế hoạch khi có đợt đơn giá trống hoặc `0`. Thay giả định cũ "`0` là đã có giá" | P4-Q20; KHTM-BR-07, KHTM-TB-06 |
| 3 | **Nông hộ được xem tệp đính kèm của phiếu thu mua** của chính nông hộ đó; chỉ xem/tải, không sửa | PTM-BR-15 |

## Khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-07 — người dùng CHƯA xác nhận

**Đây không phải quyết định của người dùng.** Người dùng vắng và uỷ "mọi vấn đề theo khuyến nghị của phiên chính" (2026-12-06); phiên chính đưa khuyến nghị, spec ghi theo đó dưới dạng **giả định** (nhãn `⏳` hoặc 🟡). Người dùng đổi thì sửa theo. **Không** gồm `P1-Q35` (vai trò Nông hộ bị gỡ liên kết) — câu đó **vẫn chờ người dùng**.

| # | Khuyến nghị | Câu liên quan |
| --- | --- | --- |
| 1 | Ô đơn giá đợt kế hoạch thu mua: `0,00`, `0.0` là giá trị `0` → tính là chưa có giá; ô chỉ nhận số nguyên đồng (`KHTM-AC-01.8`), dạng có phần thập phân báo sai dạng; trần ô nhập 9.007.199.254.740.991 đồng (giới hạn số chính xác của trình duyệt), máy chủ 9.999.999.999.999.999 | P4-Q22; KHTM-BR-09, KHTM-AC-01.17, 01.18, KHTM-TB-07 |
| 2 | Phiếu thu mua: giá thu mua `0` vẫn nhập và hoàn thành được (hàng tặng, khuyến mãi); `PTM-BR-03` "không âm" giữ nguyên; điền sẵn từ đợt kế hoạch cũ có giá `0` thì điền `0`, người dùng sửa được | P4-Q23, P4-Q21; PTM-BR-16, PTM-BR-05, PTM-AC-01.23, 01.24 |
| 3 | `KHTM-AC-02.7` hai người cùng chốt: người sau nhận 409 (xung đột phiên bản) hoặc 422 `INVALID_STATUS` tuỳ thời điểm; cả hai là kết quả đúng — khớp thẻ [`procurement-plans.md`](../../../docs/contracts/du-an/procurement-plans.md) §7 | KHTM-AC-02.7 |
| 4 | Tệp của phiếu thu mua nháp đã xoá: không ai tải được, kể cả quản trị; giữ như hiện tại ([ADR-0183](../../../docs/adr/0183-nhanh-du-an-tep-dinh-kem-chung-tu-kho-va-thu-mua-qua-core-files-purpose-checker-cot-id-tep-tren-ban-ghi-chu-khong-cham-core.md)) | PTM-BR-17, PTM-AC-01.25 |
| 5 | Kế hoạch đã chốt có đợt giá `0` hoặc `null`: giữ nguyên, không mở lại — **vẫn là giả định 🟡**, đã áp theo khuyến nghị | P4-Q21 |

## Mục lục theo chủ đề

| Chủ đề | Câu |
| --- | --- |
| A. Mô hình kho và tồn (Pha 3, dùng chung Pha 5) | P3-Q01…Q11, Q32 |
| B. Chứng từ và loại nghiệp vụ | P3-Q12…Q17 |
| C. Cấu hình kho | P3-Q18…Q21 |
| D. Tồn đầu kỳ và chốt sổ | P3-Q22…Q24 |
| E. Kiểm kê | P3-Q25, Q26 |
| F. Yêu cầu cấp phát | P3-Q27…Q30 |
| G. Phạm vi dữ liệu | P3-Q31 |
| H. Kế hoạch thu mua | P4-Q01…Q06, Q20, Q21, Q22 |
| I. Thu hoạch | P4-Q07…Q09 |
| J. Phiếu thu mua và công nợ | P4-Q10…Q16, Q23 |
| K. Yêu cầu bán hàng | P4-Q17…Q19 |
| L. Kho nông sản (khác kho vật tư) | P5-Q01…Q14 |
| M. Tệp đính kèm của chứng từ (chung Pha 3, 4, 5) | P3-Q33, Q34 |

---

# PHA 3 — Kho vật tư

## A. Mô hình kho và tồn

### P3-Q01 ✅ — Kho vật tư và kho nông sản: gộp hay tách? (NGƯỜI DÙNG ĐÃ CHỐT 28/11/2026)
- **Quyết định:** **gộp lõi kho/tồn/chứng từ, tách cấu hình theo loại hàng.** Giao diện vẫn hai nhóm menu như hệ thống nguồn. Thư mục lõi dùng chung là `_chung-kho`. Phần còn lại của câu (bằng chứng, phương án khác) giữ bên dưới để đối chiếu.
- **Bằng chứng mới (đọc từ giao diện 27/11/2026, `ns-cau-hinh*`):** hai nhóm menu có **hai bộ cấu hình độc lập** (mã kho, mã phiếu, công tắc lô/hạn/mùa vụ/âm tồn) với giá trị hiện có khác nhau (vật tư: theo mùa vụ bật, hạn bật; nông sản: tắt cả hai), nhưng **cùng loại công tắc** và bốn loại phiếu giống hệt. Đề xuất sửa: **gộp lõi kho/tồn/chứng từ, tách cấu hình theo loại hàng** (một bảng cấu hình, mỗi loại hàng một dòng). Vẫn cần người dùng chốt.
- **Hỏi:** Hai nhóm menu kho có cùng khuôn (kho, tồn đầu kỳ, nhập, xuất, điều chuyển, kiểm kê). Làm **một** hệ thống kho dùng chung hai loại hàng, hay làm **hai** hệ thống riêng?
- **Giả định chọn (đề xuất mặc định):** **Gộp phần lõi**: một bảng kho, một sổ tồn theo lô, một bộ chứng từ, mỗi dòng/kho có cột loại hàng (vật tư / nông sản). Hai nhóm menu **vẫn tách riêng** (đúng như nguồn), chỉ khác danh mục hàng, loại nghiệp vụ, trường chi tiết (phân loại, mùa vụ, lý do huỷ). Căn cứ: nguồn mô tả "Kho công ty — kho trung tâm, quản lý toàn bộ vật tư và nông sản", nghĩa là **một kho vật lý chứa cả hai**; làm hai bộ riêng sẽ khó có tồn chung.
- **Phương án khác:** (b) tách hoàn toàn hai bộ bảng, copy code; đơn giản hơn lúc đầu nhưng sửa luật phải sửa hai nơi, và một kho không chứa được cả hai.
- **Chặn:** ERD, cách chia việc Pha 3 và Pha 5, toàn bộ `_chung-kho`. **Phần dùng chung** nếu gộp: luật ghi sổ/tồn/lô/mã (`KHO-*`), cấu hình, kho, tồn đầu kỳ, nhập, xuất, điều chuyển, kiểm kê. **Phần riêng:** danh mục hàng (vật tư: danh mục + loại; nông sản: sản phẩm + phân loại + mùa vụ), danh sách loại nghiệp vụ, kiểm tra riêng (hạn bắt buộc, lý do huỷ), nghiệp vụ cấp phát (chỉ vật tư), "chờ duyệt kho nhận" (chỉ nông sản).

### P3-Q02 ✅ — Tồn theo lô? Lô và hạn sử dụng có bắt buộc? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện VNPT Green 27/11/2026, `vt-cau-hinh-tab3-cuon.png`, `ns-cau-hinh.png`):** lô và hạn sử dụng là **công tắc cấu hình cấp đơn vị**. `Quản lý theo lô hàng` bật = mỗi lần nhập/xuất là một lô riêng, **bắt buộc nhập số lô**. `Quản lý hạn sử dụng` (vật tư) / `Hạn bảo quản nông sản` bật = theo dõi và cảnh báo hết hạn; khi bật phải khai `Cảnh báo … (số ngày trước)*`. Tài khoản đọc: vật tư lô bật, hạn bật; nông sản lô bật, hạn tắt. Cũng có công tắc `Theo dõi kho theo mùa vụ`: mùa vụ là **một chiều của tồn** (nhập, xuất, kiểm kê, tồn đầu kỳ theo mùa vụ).
- **Còn lại (hỏi nhỏ, giữ `⏳`):** khi **tắt** `Quản lý theo lô hàng` thì tồn tính theo (kho, mặt hàng)? Đề xuất: đúng.
- **Hỏi gốc / đề xuất cũ:** giữ bên dưới để đối chiếu.
- **Hỏi:** Số tồn quản lý theo từng lô (mỗi lô một hạn sử dụng), hay chỉ cộng gộp theo mặt hàng? Có bắt buộc nhập lô và hạn sử dụng không?
- **Giả định chọn (đề xuất mặc định):** Tồn theo (kho, mặt hàng, lô). Vật tư: lô và hạn **bắt buộc** (nguồn đánh `*` ở dòng nhập/xuất/điều chuyển). Nông sản: lô bắt buộc, hạn tuỳ chọn (nguồn không `*` ở hạn). Không có công tắc tắt. Căn cứ: đây là điều nguồn thể hiện trên form.
- **Phương án khác:** theo cấu hình mục `Quản lý lô (batch) và hạn sử dụng` ở kho nông sản (nguồn có tiêu đề này, nghĩa là **có thể tắt**): tắt thì tồn chỉ theo mặt hàng. Hoặc: tồn theo mặt hàng, lô chỉ ghi chú.
- **Chặn:** mô hình tồn, mọi chứng từ kho (KHO-BR-02).

### P3-Q03 🔴 — Xuất kho lấy lô nào?
- **Hỏi:** Khi xuất, người dùng tự chọn lô ở từng dòng, hay hệ thống tự lấy lô cũ nhất / sắp hết hạn trước?
- **Giả định chọn (đề xuất mặc định):** **Người dùng chọn lô** ở từng dòng; không tự động. Căn cứ: form xuất có cột `Số lô*` và `Tồn kho`/`Tồn khả dụng` nhập tay, không thấy nút "tự phân bổ".
- **Phương án khác:** (b) hệ thống gợi ý lô hết hạn sớm nhất (FEFO) điền sẵn, người dùng sửa được; (c) hệ thống tự chia lô FIFO, ẩn cột lô.
- **Chặn:** phiếu xuất, điều chuyển (cả P3 và P5); KHO-BR-04.

### P3-Q04 ✅ — Có cho tồn kho âm không? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026):** là **công tắc cấu hình**, không phải luật cứng. `Cho phép xuất âm tồn kho` **tắt** thì "không thể tạo phiếu xuất khi tồn kho không đủ"; có thêm hai công tắc riêng `… theo mùa vụ` và `… theo lô (batch)`. Giá trị hiện có ở tài khoản đọc: cả ba **tắt**.
- **Còn lại (giữ `⏳`):** (a) chặn ở bước **Lưu** hay **Ghi sổ** (nguồn nói "tạo phiếu xuất"); (b) cách ba công tắc kết hợp (bật chung mà tắt theo lô thì sao); (c) khi bật có cảnh báo không. Đề xuất: chặn cả Lưu lẫn Ghi sổ khi tắt; xuất âm theo chiều nào thì công tắc chiều đó phải bật; không cảnh báo.
- **Hỏi:** Xuất nhiều hơn số đang có trong kho thì sao?
- **Giả định chọn (đề xuất mặc định):** **Không cho**: số xuất của một lô trong một phiếu không vượt tồn lô lúc ghi sổ. Căn cứ: form xuất có cột Tồn kho để người dùng thấy trước; âm kho làm kiểm kê sai.
- **Phương án khác:** cho âm kèm cảnh báo, bù bằng phiếu nhập sau (hợp kho vận hành nhanh, nhập chứng từ muộn).
- **Chặn:** KHO-BR-03, phiếu xuất, điều chuyển.

### P3-Q05 🔴 — Lưu và Ghi sổ: tồn thay đổi lúc nào?
- **Hỏi:** `Lưu` (trạng thái Khởi tạo) chỉ nháp, `Ghi sổ` mới làm tồn thay đổi — đúng không? Lưu có kiểm đủ ô bắt buộc không?
- **Giả định chọn (đề xuất mặc định):** Đúng: chỉ Ghi sổ đổi tồn; Lưu kiểm đủ ô bắt buộc như Ghi sổ (đơn giản, tránh nháp lỡ dở). Phiếu Khởi tạo sửa, xoá được.
- **Phương án khác:** Lưu nháp không kiểm gì, Ghi sổ mới kiểm đủ.
- **Chặn:** KHO-US-01/02, KHO-BR-01, mọi chứng từ.

### P3-Q06 🟠 — Có "giữ chỗ" tồn khi Lưu phiếu xuất không (Tồn khả dụng là gì)?
- **Hỏi:** Phiếu xuất nông sản có cột `Tồn khả dụng`; vật tư có `Tồn kho`. Tồn khả dụng khác tồn sổ ở chỗ nào?
- **Giả định chọn (đề xuất mặc định):** **Không giữ chỗ**: tồn khả dụng = tồn sổ của lô; hai phiếu nháp cùng xuất một lô, phiếu ghi sổ sau bị từ chối nếu hết. Căn cứ: đơn giản nhất.
- **Phương án khác:** phiếu xuất `Khởi tạo` (và điều chuyển nháp) **giữ chỗ**, tồn khả dụng = tồn − số đang giữ.
- **Chặn:** KHO-AC-02.5, hiển thị cột tồn ở phiếu xuất.

### P3-Q07 🔴 — Ghi sổ rồi có sửa hay huỷ được không?
- **Hỏi:** Phiếu đã ghi sổ sai thì xử lý thế nào?
- **Giả định chọn (đề xuất mặc định):** **Không sửa, không xoá**; sai thì lập phiếu ngược (nhập khác / xuất khác / kiểm kê). Căn cứ: sổ kho cần dấu vết; hệ thống nguồn không thấy nút "bỏ ghi sổ".
- **Phương án khác:** có quyền riêng "bỏ ghi sổ" (đảo bút toán), chỉ khi không làm tồn âm và chưa chốt sổ năm.
- **Chặn:** KHO-BR-05, mọi chứng từ.

### P3-Q08 🔴 — Đơn vị tính nhập/xuất quy đổi ra sao?
- **Hỏi:** Phiếu nhập chọn `Đơn vị tính nhập`, phiếu xuất chọn `Đơn vị tính xuất`, điều chuyển có cả hai. Nhập bằng "tạ", xuất bằng "kg" thì tồn tính thế nào?
- **Giả định chọn (đề xuất mặc định):** Mỗi mặt hàng có **một đơn vị gốc**; tồn lưu theo đơn vị gốc; đơn vị nhập/xuất chỉ chọn được trong các đơn vị **có hệ số quy đổi khai trong danh mục** (Pha 1); chưa khai quy đổi thì chỉ chọn đơn vị gốc. Căn cứ: nguồn có nhiều đơn vị (kg, tấn, tạ, lít, chai, bao…) trong cùng danh sách.
- **Phương án khác:** (b) không quy đổi, tồn lưu theo từng đơn vị nhập, xuất phải cùng đơn vị; (c) chỉ cho một đơn vị cố định/mặt hàng, ẩn ô chọn.
- **Chặn:** KHO-BR-06, nhập/xuất/điều chuyển/kiểm kê; **ảnh hưởng danh mục vật tư và sản phẩm của Pha 1** (cần bảng quy đổi) — báo BA Pha 1.

### P3-Q09 🟠 — Có theo dõi giá trị (đơn giá, tiền) của tồn kho không?
- **Hỏi:** Chứng từ kho có ghi đơn giá, thành tiền; hệ thống có tính giá trị tồn không?
- **Giả định chọn (đề xuất mặc định):** **Không**, chỉ số lượng. Căn cứ: form nhập/xuất/điều chuyển nguồn **không có cột đơn giá** (cột tiền chỉ có ở phiếu thu mua).
- **Phương án khác:** thêm đơn giá nhập, tính giá bình quân hoặc FIFO.
- **Chặn:** ERD, báo cáo giá trị; không chặn việc làm số lượng.

### P3-Q10 🟡 — Hàng hết hạn: cảnh báo hay chặn? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** có **cảnh báo sắp hết hạn** — ô `Cảnh báo vật tư sắp hết hạn (số ngày trước)*` bắt buộc khi bật `Quản lý hạn sử dụng`. **Chưa biết:** cảnh báo hiện ở đâu, có chặn xuất lô hết hạn không. Đề xuất giữ: không chặn.
- **Hỏi:** Hạn sử dụng đã qua mà vẫn chọn xuất/dùng thì sao? Hạn sử dụng trước ngày nhập có chặn không?
- **Giả định chọn (đề xuất mặc định):** Xuất lô hết hạn **không chặn, không cảnh báo**; nhập với hạn trước ngày nhập kho **chặn** (hợp lý hiển nhiên). Căn cứ: đơn giản; xuất huỷ chính là cách xử lý hàng hết hạn.
- **Phương án khác:** cảnh báo/chặn xuất lô hết hạn trừ loại `Xuất hủy`; màn "hàng sắp hết hạn".
- **Chặn:** KHO-AC-02.8, VTNK-BR-03.

### P3-Q11 🟡 — Có màn xem tồn kho, thẻ kho, báo cáo nhập–xuất–tồn không?
- **Hỏi:** Hôm nay người dùng xem số tồn ở đâu?
- **Giả định chọn (đề xuất mặc định):** **Ngoài phạm vi** Pha 3, 5 (nguồn không có menu xem tồn; số tồn chỉ hiện trong dòng phiếu xuất và kiểm kê). Đề nghị đưa vào đợt báo cáo/dashboard sau.
- **Phương án khác:** thêm một màn "Tồn kho" (kho × mặt hàng × lô) trong Pha 3.
- **Chặn:** không chặn thi công; có thể ảnh hưởng người dùng thấy hệ thống "thiếu".

## B. Chứng từ và loại nghiệp vụ

### P3-Q12 🔴 — Loại nghiệp vụ nào người dùng tự tạo, loại nào hệ thống sinh?
- **Hỏi:** Bộ lọc có nhiều loại hơn form Thêm. Có phải các loại không chọn được ở form (điều chuyển, kiểm kê, chốt sổ, cấp phát nông hộ, nhập từ nhóm SX…) do hệ thống tự sinh từ chứng từ khác?
- **Giả định chọn (đề xuất mặc định):** Đúng. Tay: nhập `Nhập lại`, `Nhập khác`, `Nhập từ Nhà Cung cấp`; xuất `Xuất cấp phát cho Nhóm sản xuất`, `Xuất hủy`, `Xuất trả`. Còn lại hệ thống sinh, chỉ xem, không sửa/xoá. Căn cứ: danh sách chọn ở form nguồn.
- **Phương án khác:** cho tạo tay mọi loại.
- **Chặn:** KHO-BR-11, phiếu nhập, xuất. **Mâu thuẫn nguồn:** vật tư nhập 6 loại (lọc) / 3 (form); xuất 10 / 3; nông sản nhập 7 / 2, xuất 8 / 4. `Ngày chứng từ` có trên danh sách nhập vật tư nhưng không có ở form Thêm.

### P3-Q13 🟠 — Nghĩa của từng loại nghiệp vụ và vài cột
- **Hỏi:** (a) `Nhập lại`, `Xuất trả`, `Xuất sử dụng`, `Nhập từ Nhóm sản xuất`: nghĩa chính xác (ví dụ Nhập lại = nhận lại hàng đã xuất cho nhóm SX nhưng không dùng?). (b) Cột `Số lượng NVL` ở danh sách là số dòng hay tổng số lượng? (c) Xuất huỷ vật tư có cần ghi lý do như nông sản không?
- **Giả định chọn (đề xuất mặc định):** (a) chưa đoán; **cần người dùng mô tả** từng loại một câu. (b) số dòng vật tư (số mã). (c) có lý do tuỳ chọn (ô ghi chú phiếu).
- **Phương án khác:** (c) bắt buộc lý do như nông sản.
- **Chặn:** nhãn và hiệu lực từng loại; AC của phiếu nhập/xuất.

### P3-Q14 🔴 — Xuất cấp phát: nhóm sản xuất / nông hộ nhận ở đâu, hàng đi đâu?
- **Hỏi:** Danh sách phiếu xuất có `Đối tượng nhận` nhưng form xuất không có ô chọn. (a) Chọn nhóm sản xuất/nông hộ nhận ở đâu? (b) Khi cấp phát, vật tư có **vào kho ảo** của nhóm/nông hộ (nguồn có cấu hình kho nhóm SX, kho nông hộ — đều kho ảo) hay chỉ ghi nhận đã xuất?
- **Giả định chọn (đề xuất mặc định):** (a) thêm ô **Đối tượng nhận** bắt buộc khi loại là cấp phát (nhóm SX hoặc nông hộ). (b) **chỉ ghi nhận xuất**, không tạo tồn ở kho ảo của bên nhận ở bản đầu (đơn giản nhất).
- **Phương án khác:** (b) cấp phát tăng tồn kho ảo của nhóm SX/nông hộ, bên nhận "dùng" vật tư bằng nhật ký công việc (Pha 2) trừ kho ảo.
- **Chặn:** phiếu xuất, yêu cầu cấp phát, **liên quan Pha 2** (công việc dùng vật tư); kiến trúc kho ảo.

### P3-Q15 ✅ — Mã kho và mã phiếu sinh thế nào? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026, `vt-cau-hinh-tab2-opt.txt`, `ns-cau-hinh.png`):** **Mã kho**: hai hình thức `Cấu hình mã kho tự động` (Độ dài tối đa, Tiền tố, Dấu phân cách [-, /, ., không dùng], Số chữ số [vật tư 1–10, nông sản 3–5], Xem trước) hoặc `Tự khai báo mã kho khi thêm mới`. **Mã phiếu**: **4 loại** — nhập `PNK`, xuất `PXK`, điều chuyển `PDCK`, kiểm kê `PKK`; mỗi loại có Tên hiển thị, Tiền tố*, Xem trước; công tắc `Reset số thứ tự mã phiếu` — khi bật chọn chu kỳ `Tháng`/`Năm`, dấu phân cách chu kỳ, định dạng năm `yyyy`/`yy`; ví dụ `PNK112026001`, tắt: `PNK001`.
- **Còn lại (giữ `⏳`):** reset làm số về 001 đầu chu kỳ (chỉ suy từ tên); mã có duy nhất/không cấp lại; phiếu **tồn đầu kỳ, yêu cầu cấp phát** không có trong bảng 4 loại — mã của chúng thế nào.
- **Hỏi:** Nguồn có "cấu hình sinh mã tự động": mã kho (tự động hoặc tự khai), mã phiếu có tiền tố + xem trước. Định dạng mã ra sao (tiền tố + năm + số thứ tự)? Đặt lại số mỗi năm không?
- **Giả định chọn (đề xuất mặc định):** `<tiền tố>-<năm tài chính>-<số thứ tự 4 chữ số>`, đếm riêng từng loại phiếu và từng năm, không cấp lại mã đã dùng. Mã kho tự động: `<tiền tố>-<số thứ tự>`. Căn cứ: ví dụ `Xem trước` ở nguồn; BA chọn dạng đơn giản.
- **Phương án khác:** theo tháng; số không đặt lại; mã không có năm.
- **Chặn:** KHO-US-03, cấu hình (cả P3 và P5), mã phiếu thu mua (P4-Q16).

### P3-Q16 🟠 — Ai được Ghi sổ? Người lập có được tự ghi sổ?
- **Hỏi:** Ghi sổ là quyền riêng hay đi cùng quyền lập phiếu? Người lập và người ghi sổ phải khác nhau không?
- **Giả định chọn (đề xuất mặc định):** Quyền `post` **tách riêng** khỏi `create`; **không** bắt buộc người ghi sổ ≠ người lập (đơn vị nhỏ). Quyền gán qua vai trò như Core.
- **Phương án khác:** gộp một quyền; hoặc bắt buộc hai người.
- **Chặn:** mục Quyền mọi chứng từ.

### P3-Q17 🟠 — Điều chuyển vật tư: một bước? giữa kho nào? (có thêm bằng chứng)
- **Đã biết (đọc từ giao diện 27/11/2026, `vt-dieu-chuyen.txt`):** điều chuyển **nông sản** chỉ lập được khi đơn vị có **tối thiểu 2 kho vật lý đang hoạt động** và kho công ty cấu hình là kho vật lý. Điều chuyển **vật tư** ở tài khoản đọc vẫn hiện nút `Thêm mới` (0 kho) — chưa biết có cùng điều kiện. Hỏi thêm: vật tư có cùng điều kiện 2 kho vật lý không? Đề xuất: có (cùng khuôn).
- **Hỏi:** Phiếu điều chuyển vật tư chỉ có `Khởi tạo` → `Đã điều chuyển` và nút `Lưu` (không có Ghi sổ, tên menu lại là "yêu cầu"). Tức là thực hiện một bước, không cần kho nhận xác nhận? Chuyển giữa kho nào được?
- **Giả định chọn (đề xuất mặc định):** Một bước: Lưu rồi bấm thực hiện điều chuyển → trừ kho xuất, cộng kho nhập cùng lúc. Chuyển giữa mọi kho `Hoạt động` của đơn vị; không ghi hao hụt. Khác nông sản (có chờ duyệt kho nhận, P5-Q06).
- **Phương án khác:** vật tư cũng có bước kho nhận duyệt; hoặc "yêu cầu" thật: bên nhận tạo yêu cầu, bên giữ duyệt.
- **Chặn:** `vat-tu-dieu-chuyen`, tên nút thực hiện.

## C. Cấu hình kho

### P3-Q18 🟠 — Kho vật lý / ảo, kho nhóm SX, kho nông hộ: ảnh hưởng gì?
- **Hỏi:** Chọn kho công ty vật lý hay ảo thay đổi nghiệp vụ thế nào (ví dụ kho ảo không cần địa chỉ, diện tích)? Kho nhóm SX, kho nông hộ (chỉ ảo) được tạo ra khi nào, ai tạo (tự sinh khi có nhóm SX/nông hộ mới)? Đổi cấu hình sau khi đã dùng được không?
- **Giả định chọn (đề xuất mặc định):** Kho ảo: không bắt buộc địa chỉ, diện tích, sức chứa. Kho nhóm SX / nông hộ: **người dùng tự thêm**, không tự sinh. Đã có kho hoặc chứng từ thì **khoá** kiểu kho.
- **Phương án khác:** tự sinh kho ảo cho mỗi nhóm SX/nông hộ khi tạo (Pha 1); cho đổi và chuyển dữ liệu.
- **Chặn:** `vat-tu-cau-hinh-kho`, `vat-tu-kho`, `nong-san-cau-hinh-kho`; **liên quan Pha 1** nếu tự sinh.

### P3-Q19 ✅ — Tab "Cấu hình nghiệp vụ" của kho vật tư gồm những gì? (ĐÃ TRẢ LỜI)
- **Trả lời (đọc từ giao diện 27/11/2026, `ns-cau-hinh.png`):** vật tư có **4 mục**: (1) ngày bắt đầu năm tài chính, (2) `Cho phép xuất âm tồn kho`, (3) `Theo dõi kho theo mùa vụ` + `Cho phép xuất âm tồn kho theo mùa vụ`, (4) `Quản lý theo lô hàng`, `Quản lý hạn sử dụng vật tư` (+ số ngày cảnh báo), `Cho phép xuất âm tồn kho theo lô`. Nông sản có **5 mục**: như trên trừ âm theo mùa vụ, đổi thành `Hạn bảo quản nông sản`, **thêm** mục 5 `Quản lý theo Phân loại sản phẩm`. Tất cả là công tắc bật/tắt (ngoại trừ ngày bắt đầu và số ngày cảnh báo).
- **Còn lại (giữ `⏳`, hỏi nhỏ):** đổi công tắc khi đã có chứng từ — đề xuất khoá.
- **Hỏi:** Kho nông sản có 5 mục (ngày bắt đầu năm tài chính, quản lý kho, quản lý theo mùa vụ, quản lý lô và hạn sử dụng, quản lý theo phân loại sản phẩm). Kho vật tư có những mục nào? Từng mục là bật/tắt hay giá trị? Bật/tắt làm form và tồn đổi ra sao?
- **Giả định chọn (đề xuất mặc định):** Không đoán. Đề nghị người dùng **cho xem trực tiếp** tab này của hệ thống nguồn (mở hai tab 2 và 3 của cả hai kho). Tạm: kho vật tư dùng lô/hạn bắt buộc, không có tab 3 trong bản đầu.
- **Phương án khác:** bê nguyên 5 mục sang vật tư.
- **Chặn:** `vat-tu-cau-hinh-kho` (VTCH-US-03), `nong-san-cau-hinh-kho` (NSCH-US-03).

### P3-Q20 ✅ — Năm tài chính bắt đầu ngày nào? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026):** cấu hình được ở mục 1 của cấu hình nghiệp vụ (`Ngày bắt đầu`, chọn `dd/mm`); kho nông sản đang `01/01`, kho vật tư chưa chọn (`Chọn một`). **Còn lại:** giá trị khi chưa chọn (đề xuất 01/01), có đổi được khi đã có chứng từ (đề xuất không).
- **Hỏi:** Nguồn có "ngày bắt đầu năm tài chính" cấu hình được. Mặc định 01/01? Năm tài chính 2026 là từ ngày nào đến ngày nào?
- **Giả định chọn (đề xuất mặc định):** 01/01 đến 31/12, cấu hình được **một lần** trước khi có chứng từ.
- **Phương án khác:** cấu hình đổi được mỗi năm.
- **Chặn:** tồn đầu kỳ, chốt sổ, lọc "Năm tài chính" ở phiếu xuất.

### P3-Q21 🟠 — Kho: người phụ trách là ai? ngừng, xoá, sức chứa?
- **Hỏi:** (a) `Người phụ trách` là người dùng hệ thống hay nông hộ? (**mâu thuẫn nguồn:** bộ lọc ở danh sách kho chỉ có 1 người dùng; ô chọn ở form và tồn đầu kỳ có 40 tên, nhiều tên trùng tên nông hộ/vườn). (b) Kho còn tồn thì ngừng hoạt động được không? Xoá kho khi đã có chứng từ? (c) Sức chứa có chặn nhập vượt không? Diện tích, sức chứa là số thập phân, giá trị tối thiểu?
- **Giả định chọn (đề xuất mặc định):** (a) người dùng của hệ thống (đồng nhất với Core). (b) ngừng được kể cả còn tồn, không xoá khi đã phát sinh. (c) sức chứa chỉ tham khảo; số > 0, tối đa 2 chữ số thập phân.
- **Phương án khác:** (a) nông hộ hoặc người dùng; (b) ngừng chỉ khi tồn = 0; (c) cảnh báo khi vượt.
- **Chặn:** `vat-tu-kho`, `nong-san-kho`, KHO-BR-08/12.

## D. Tồn đầu kỳ và chốt sổ

### P3-Q22 🔴 — "Khai báo lần đầu": làm gì, được mấy lần? (đã biết phần nút)
- **Đã biết (đọc từ giao diện 27/11/2026, `ns-ton-dau-ky-khai-bao.txt`):** hộp Khai báo có hai nút **`Lưu nháp`** và **`Chốt sổ`**; trạng thái bản = `Chưa chốt sổ` / `Đã chốt sổ`. Dòng gồm NVL/sản phẩm, số lô, số lượng tồn, ĐVT (vật tư thêm hạn sử dụng, **không bắt buộc**). Loại nghiệp vụ tự điền. **Còn lại (giữ `⏳`):** một bản/kho/năm; kho đã có phát sinh; Chốt sổ có làm tồn có hiệu lực (đề xuất: có).
- **Hỏi:** (a) Khai báo lần đầu chỉ làm một lần mỗi kho mỗi năm? (b) Kho đã có phiếu nhập thì khai báo được không? (c) Khai báo xong tồn đổi ngay hay phải xác nhận/ghi sổ (nguồn trạng thái `Chưa chốt sổ`/`Đã chốt sổ`)?
- **Giả định chọn (đề xuất mặc định):** (a) một bản/kho/năm; (b) **không** nếu kho đã có chứng từ ghi sổ; (c) lưu là tồn đầu kỳ ở `Chưa chốt sổ` (sửa được), tồn kho đổi khi **chốt**.
- **Phương án khác:** cho khai báo bổ sung nhiều lần; tồn đổi ngay khi lưu.
- **Chặn:** `vat-tu-ton-dau-ky`, `nong-san-ton-dau-ky`.

### P3-Q23 🔴 — Chốt sổ năm tài chính và nút "Chuyển tự động" (đã trả lời phần kết chuyển)
- **Trả lời (b) (đọc từ giao diện 27/11/2026):** `Chuyển tự động` = hộp **"Kết chuyển kho"**: "hệ thống lấy **Tồn cuối kỳ của năm cũ** để thiết lập thành **Tồn đầu kỳ cho năm mới** đối với các kho đạt đủ điều kiện"; chọn `Từ năm*`, `Đến năm*`; hiển thị số **kho đủ điều kiện (Đã chốt sổ)** và **kho chưa đủ điều kiện (Chưa chốt sổ)**; nút `Hủy`, `Xác nhận`. Như vậy "đã chốt sổ" là trạng thái của bản tồn đầu kỳ (nút `Chốt sổ` ở hộp Khai báo). **Còn lại (giữ `⏳`):** (a) chốt có khoá chứng từ năm cũ; (c) còn phiếu nháp; (d) mở lại; (e) ai kết chuyển; Đến năm có phải Từ năm + 1; kết chuyển lần hai cho kho đã có tồn năm đích.
- **Hỏi:** (a) Chốt sổ làm gì: khoá năm cũ và tồn cuối năm tự thành tồn đầu năm sau? (nguồn có loại `Chốt sổ năm tài chính` ở cả nhập và xuất, cột `Kỳ chốt`) (b) Nút `Chuyển tự động` làm gì? (c) Còn phiếu nháp của năm đó thì chốt được không? (d) Mở lại năm đã chốt được không? (e) Ai chốt?
- **Giả định chọn (đề xuất mặc định):** (a) có; chốt sinh phiếu xuất/nhập loại `Chốt sổ năm tài chính` để chuyển số dư; (b) tạo cùng lúc bản tồn đầu kỳ năm sau cho các kho chưa chốt; (c) không, phải xử lý hết nháp; (d) **không mở lại** ở bản đầu; (e) quyền riêng `close`.
- **Phương án khác:** (d) mở lại bằng quyền đặc biệt khi chưa phát sinh năm sau.
- **Chặn:** `vat-tu-ton-dau-ky` (cả hai hàng chốt sổ trong bộ lọc nhập/xuất vật tư), KHO-BR-09.

### P3-Q24 🟠 — Chứng từ có ngày thuộc năm đã chốt?
- **Hỏi:** Sau khi chốt 2026, vẫn Ghi sổ được phiếu có ngày 15/12/2026 không?
- **Giả định chọn (đề xuất mặc định):** **Không** (KHO-TB-07).
- **Phương án khác:** cho, tạo chênh lệch vào đầu năm sau.
- **Chặn:** KHO-BR-09 mọi chứng từ.

## E. Kiểm kê

### P3-Q25 🔴 — "Cân bằng" làm gì? Lý do chênh lệch? (đã biết phần nút)
- **Đã biết (đọc từ giao diện 27/11/2026, `ns-kiem-ke-them.txt`):** form kiểm kê **vật tư** có nút `Huỷ`, **`Lưu`**, **`Chốt sổ`**; form kiểm kê **nông sản** chỉ có `Lưu nháp` (không thấy `Chốt sổ`). Cột vật tư có thêm `Hạn sử dụng`. Nhiều khả năng `Chốt sổ` là bước dẫn tới `Đã cân bằng`, **chưa xác nhận** và chưa biết tác động lên tồn (sinh phiếu nhập/xuất kiểm kê).
- **Hỏi:** Chuyển `Đang kiểm kê` → `Đã cân bằng` làm tồn trong hệ thống bằng số thực tế (sinh phiếu nhập/xuất kiểm kê)? Lý do chênh lệch có bắt buộc? Sau cân bằng sửa được không?
- **Giả định chọn (đề xuất mặc định):** Cân bằng sinh `Nhập kiểm kê`/`Xuất kiểm kê` đã ghi sổ cho các dòng chênh; chênh ≠ 0 **bắt buộc** lý do; đã cân bằng là khoá. Căn cứ: nguồn có hai loại nghiệp vụ kiểm kê.
- **Phương án khác:** cân bằng chỉ đổi trạng thái, không đổi tồn; hoặc cần người khác duyệt cân bằng.
- **Chặn:** `vat-tu-kiem-ke`, `nong-san-kiem-ke`. **Nguồn thiếu:** không thấy nút cân bằng, không thấy form kiểm kê **vật tư**.

### P3-Q26 🟠 — Trong lúc kiểm kê, kho có bị khoá? Số sổ sách chốt lúc nào? (đã biết một phần)
- **Đã biết (đọc từ giao diện):** `Lấy dữ liệu sổ sách` nằm trong khối danh sách, đi cùng ô tìm và bộ lọc `Loại nguyên vật liệu`; khi chưa chọn kho bảng báo "Không tìm thấy nguyên vật liệu nào" (cần chọn kho trước). Chưa bấm được vì cần dữ liệu tồn.
- **Hỏi:** (a) `Lấy dữ liệu sổ sách` chụp số tồn tại lúc bấm; nếu sau đó có phiếu nhập/xuất thì chênh lệch tính thế nào? (b) Một kho có nhiều đợt kiểm kê dở cùng lúc? (c) Bấm lấy lại sổ sách có xoá số đã đếm?
- **Giả định chọn (đề xuất mặc định):** (a) **không khoá kho**; chênh tính trên số sổ lúc lấy, nếu tồn lúc cân bằng đã khác thì yêu cầu lấy lại; (b) mỗi kho một đợt dở; (c) lấy lại giữ số đã nhập cho dòng khớp (kho, mặt hàng, lô), thêm dòng mới.
- **Phương án khác:** khoá chứng từ của kho trong lúc kiểm kê.
- **Chặn:** VTKK-AC-01.7, 01.9, 02.3.

## F. Yêu cầu cấp phát vật tư

### P3-Q27 ✅ — Ai tạo phiếu yêu cầu cấp phát, từ đâu? (NGƯỜI DÙNG ĐÃ CHỐT 28/11/2026)
- **Quyết định:** **nông hộ tự đăng nhập trên web**; tài khoản loại "Nông hộ" tạo phiếu yêu cầu cấp phát và xem trạng thái phiếu của mình. **Giả định đơn giản nhất cho phần còn lại:** tài khoản Nông hộ gắn đúng một nông hộ và chỉ thấy/tạo dữ liệu của nông hộ đó (KHO-BR-15); không sửa phiếu đã gửi. Đề xuất cũ ("cán bộ nhập hộ") bỏ.
- **Hỏi:** Màn không có nút Thêm; nhật ký dịch bệnh (Pha 2) có trạng thái yêu cầu cấp phát. Nông hộ gửi từ ứng dụng của nông hộ (có trong phạm vi) hay cán bộ nhập hộ trên web? Phiếu có thể sinh từ nhật ký dịch bệnh?
- **Giả định chọn (đề xuất mặc định):** Phiếu do **cán bộ nhập hộ nông hộ trên web** bằng nút Thêm (ứng dụng nông hộ ngoài phạm vi); phiếu có thể gắn tuỳ chọn một nhật ký dịch bệnh. Căn cứ: tránh dựng ứng dụng nông hộ.
- **Phương án khác:** chỉ nhận qua ứng dụng nông hộ/API về sau; web chỉ xem và duyệt (đúng như nguồn).
- **Chặn:** `vat-tu-yeu-cau-cap-phat` (có nút Thêm hay không), **liên quan Pha 2** (nhật ký dịch bệnh) và ứng dụng nông hộ.

### P3-Q28 🟠 — Ai phê duyệt? (giả định theo quyết định nông hộ tự đăng nhập)
- **Giả định chọn:** người có quyền `approve`, một cấp; Nông hộ không có quyền này.
- **Hỏi:** Người nào/cấp nào duyệt: cán bộ nhóm sản xuất, thủ kho, ban quản lý? Một cấp hay nhiều?
- **Giả định chọn (đề xuất mặc định):** Một cấp; ai có quyền `approve` (gán qua vai trò). Căn cứ: Core có phân quyền theo màn × thao tác.
- **Phương án khác:** duyệt theo nhóm SX của nông hộ (người phụ trách nhóm); hai cấp.
- **Chặn:** VTCP-US-02.

### P3-Q29 🔴 — Duyệt xong, phiếu xuất sinh ra thế nào?
- **Hỏi:** Sau khi duyệt, hệ thống tự tạo phiếu xuất `Xuất cấp phát cho Nông hộ` (loại có trong bộ lọc nguồn), hay thủ kho tự lập phiếu xuất? Duyệt có tự trừ kho?
- **Giả định chọn (đề xuất mặc định):** Tự tạo phiếu xuất ở `Khởi tạo` (liên kết với phiếu yêu cầu); **thủ kho chọn kho, lô rồi Ghi sổ**; duyệt không trừ kho.
- **Phương án khác:** hoàn toàn thủ công, không liên kết; hoặc duyệt = tự chọn lô và ghi sổ luôn.
- **Chặn:** VTCP-US-02, VTXK.

### P3-Q30 🟡 — Từ chối: lý do, đổi số lượng, mở lại?
- **Hỏi:** Từ chối có bắt buộc lý do? Người duyệt được sửa số lượng từng vật tư? Phiếu đã duyệt/từ chối có mở lại được?
- **Giả định chọn (đề xuất mặc định):** lý do bắt buộc; **không** sửa số lượng (từ chối rồi nông hộ gửi phiếu mới); không mở lại.
- **Phương án khác:** cho sửa số lượng khi duyệt; mở lại bằng quyền riêng.
- **Chặn:** VTCP-AC-02.4, 02.8.

## G. Phạm vi dữ liệu

### P3-Q31 🟠 — Ngữ cảnh "Nhóm SX" ở thanh đầu có giới hạn dữ liệu thấy? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** bấm tên nhóm ở thanh đầu mở danh sách "CHỌN NHÓM SẢN XUẤT" (mã `NSX-PLxx` + tên, **một** nhóm được chọn, nhóm hiện tại có dấu tick). Chưa biết ngữ cảnh lọc dữ liệu hay chỉ là mặc định (danh sách kho ở tài khoản đọc rỗng).
- **Hỏi:** Nguồn cho đổi ngữ cảnh nhóm sản xuất ở thanh đầu. Người dùng ở ngữ cảnh một nhóm chỉ thấy kho/chứng từ của nhóm đó, hay thấy cả đơn vị?
- **Giả định chọn (đề xuất mặc định):** Phạm vi dữ liệu là **cấp đơn vị**; ngữ cảnh nhóm SX chỉ là bộ lọc mặc định, không phải ranh giới quyền. Căn cứ: Core chỉ có quyền theo màn × thao tác, chưa có phạm vi dữ liệu theo nhóm.
- **Phương án khác:** hạn chế dữ liệu theo nhóm sản xuất (cần cơ chế phạm vi dữ liệu mới — việc của architect).
- **Chặn:** mọi menu Pha 3–5; **liên quan Pha 1** (nhóm sản xuất, người dùng–nhóm) và kiến trúc.

### P3-Q32 🟠 — Kho vật tư bật "theo dõi theo mùa vụ" nhưng form không có ô mùa vụ
- **Hỏi:** Ở tài khoản đọc, vật tư **bật** `Theo dõi kho theo mùa vụ`, nhưng form `Thêm mới phiếu nhập` và `phiếu xuất` vật tư **không có ô Mùa vụ** ở dòng (nông sản có). Mùa vụ chọn ở đâu khi lập chứng từ vật tư? Có thể ô chỉ hiện thêm theo ngữ cảnh, hoặc công tắc không áp cho phiếu nhập.
- **Giả định chọn (đề xuất mặc định):** Khi bật, dòng nhập/xuất vật tư có ô **Mùa vụ** (bắt buộc), như nông sản.
- **Phương án khác:** vật tư chỉ theo dõi mùa vụ ở bước cấp phát/dùng (nhật ký công việc, Pha 2), không ở chứng từ kho.
- **Chặn:** KHO-BR-02, `vat-tu-phieu-nhap`, `vat-tu-phieu-xuat`, `vat-tu-ton-dau-ky`; liên Pha 2.

---

# PHA 4 — Thu mua và thu hoạch

## H. Kế hoạch thu mua

### P4-Q01 ✅ — Vòng đời kế hoạch: `Chốt kế hoạch` làm gì? (NGƯỜI DÙNG ĐÃ CHỐT VẾ GIÁ 02/12/2026, ĐÓNG CẢ CÂU 04/12/2026)
- **Quyết định 02/12/2026 (người dùng):** **giữ cấm sửa giá đợt sau khi chốt.** Để không có kế hoạch đã chốt mà đợt chưa có giá, **Chốt kế hoạch bị từ chối khi còn đợt chưa có đơn giá** (`KHTM-BR-07`, `KHTM-AC-02.8`, `KHTM-TB-06`); đợt vẫn lưu được khi chưa có giá. Phương án *sau chốt vẫn sửa được đơn giá* bị loại.
- **Quyết định 04/12/2026 (người dùng): đóng cả câu.** Giả định chọn bên dưới thành luật: Lưu → `Khởi tạo` (sửa, xoá được; lưu được khi chưa có đợt — `KHTM-AC-01.3`); Chốt → `Đang tiến hành` và khoá; `Hoàn thành` do người dùng bấm; chốt cần ít nhất một đợt. Chi tiết còn treo trước đây cũng đóng theo đề xuất đang ghi ở spec: **sau chốt vẫn sửa được ghi chú** (`KHTM-AC-02.1`, `KHTM-BR-05`); xoá kế hoạch `Khởi tạo` được, kế hoạch đã có phiếu thu mua không xoá (`KHTM-AC-02.5`, `02.6`). Phần còn lại của câu giữ bên dưới để đối chiếu.
- **Hỏi:** `Khởi tạo`, `Đang tiến hành`, `Hoàn thành` chuyển bằng gì: bấm nút hay theo ngày? Sau Chốt sửa được gì? Kế hoạch chưa chốt có dùng được ở phiếu thu mua?
- **Giả định chọn (đề xuất mặc định):** `Lưu` → `Khởi tạo` (sửa, xoá được); `Chốt kế hoạch` → `Đang tiến hành` (khoá, chỉ phiếu thu mua theo kế hoạch dùng được kế hoạch này); `Hoàn thành` do người dùng bấm. Chốt cần ít nhất một đợt.
- **Phương án khác:** hoàn thành tự động theo ngày kết thúc; sau chốt vẫn sửa được ghi chú và đơn giá.
- **Chặn:** KHTM-US-02, phiếu thu mua theo kế hoạch.

### P4-Q02 🟠 — Đợt thu mua: ràng buộc? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** đợt **được lưu khi chưa có đơn giá**; hệ thống chỉ nhắc "N đợt chưa có đơn giá — vui lòng cập nhật trước ngày … Nông hộ sẽ thấy giá tiền ngay khi bạn điền vào". Các ràng buộc khác (nằm trong thời gian kế hoạch, chồng ngày, tổng sản lượng) chưa thấy.
- **Hỏi:** Đợt phải nằm trong thời gian kế hoạch? Hai đợt chồng ngày được? Tổng "Kế hoạch thu mua" các đợt có ràng buộc với tổng "Sản lượng dự báo"? "Sản lượng dự báo" ở đợt tự lấy từ kỳ dự báo (Pha 2) hay nhập tay? Ô `Kế hoạch thu mua` là sản lượng kế hoạch?
- **Giả định chọn (đề xuất mặc định):** Đợt nằm trong thời gian kế hoạch; chồng được; không ràng buộc tổng; sản lượng dự báo **nhập tay**; `Kế hoạch thu mua` = sản lượng định mua (kg).
- **Phương án khác:** sản lượng dự báo lấy từ kỳ dự báo; tổng đợt ≤ dự báo.
- **Chặn:** KHTM-AC-01.5…01.6; **liên quan Pha 2** (dự báo sản lượng).

### P4-Q03 🔴 — Đơn giá kế hoạch so với giá thu mua thực tế (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** đơn giá kế hoạch là giá **nông hộ nhìn thấy ngay khi điền** — tức giá **công bố** cho nông hộ, không chỉ nội bộ. Chưa biết giá phiếu thu mua có buộc theo đó. Đề xuất giữ: giá phiếu điền sẵn từ đơn giá đợt, sửa được.
- **Hỏi:** Đơn giá kế hoạch (vnđ/kg) ràng buộc giá phiếu thu mua thế nào?
- **Giả định chọn (đề xuất mặc định):** Chỉ **giá tham chiếu**: điền sẵn vào ô Giá thu mua của phiếu thuộc đợt; sửa được; không chặn, không cảnh báo khi lệch.
- **Phương án khác:** cảnh báo khi lệch quá x%; bắt buộc bằng đơn giá kế hoạch; chặn vượt.
- **Liên quan (khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07, người dùng chưa xác nhận):** giá `0` ở phiếu — P4-Q23; đợt chốt cũ có giá `0` → điền sẵn `0` — P4-Q21.
- **Chặn:** PTM-BR-05, KHTM-BR-04.

### P4-Q04 🟠 — Kế hoạch gắn mùa vụ thế nào?
- **Hỏi:** Ba ô xám "Hệ thống tự cập nhật" (Tên kế hoạch, Căn cứ kỳ dự báo, Sản phẩm) tự điền theo gì? Tên tự sinh theo mẫu nào? Một mùa vụ có nhiều kế hoạch thu mua? Kế hoạch gắn một kỳ dự báo nào?
- **Giả định chọn (đề xuất mặc định):** Tên = "Kế hoạch thu mua <tên mùa vụ>"; sản phẩm = sản phẩm chính của mùa vụ; căn cứ = kỳ dự báo gần nhất của mùa vụ (nếu có, để trống nếu không); một mùa vụ **nhiều** kế hoạch được.
- **Phương án khác:** một mùa vụ một kế hoạch; tên sửa được.
- **Chặn:** KHTM-AC-01.2, 01.10; **liên quan Pha 2** (mùa vụ, dự báo).

### P4-Q05 🟡 — "Thời gian trễ thu mua (ngày)" nghĩa gì?
- **Hỏi:** Đây là số ngày gì: từ thu hoạch đến thu mua tối đa? Có chặn phiếu thu mua quá hạn?
- **Giả định chọn (đề xuất mặc định):** Chỉ là **thông tin**, không chặn gì.
- **Phương án khác:** cảnh báo khi ngày thu mua trễ hơn ngày thu hoạch quá số ngày này.
- **Chặn:** không chặn thi công.

### P4-Q06 🟠 — Đơn vị khối lượng nông sản
- **Hỏi:** Đơn giá "vnđ/kg", nhưng phiếu thu mua có ô `Đơn vị tính` và kho nông sản có `ĐVT`. Mọi nông sản tính bằng kg, hay đơn vị theo từng sản phẩm?
- **Giả định chọn (đề xuất mặc định):** Đơn vị tính theo danh mục sản phẩm (Pha 1); thu mua/thu hoạch/kế hoạch dùng **đơn vị gốc của sản phẩm**; kế hoạch giả định sản phẩm tính bằng kg.
- **Phương án khác:** ép kg toàn hệ thống.
- **Chặn:** KHTM-BR-06, TH-BR-02, và liên hệ P3-Q08.

## I. Thu hoạch

### P4-Q07 🔴 — "Thu hoạch theo kế hoạch" và "Thu hoạch khác"; ai ghi? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026, `th-khac.txt`):** hai nút là **hai chế độ xem danh sách**, không phải form; màn **không có nút Thêm mới**. Chế độ theo kế hoạch xem theo `Lần thu hoạch`; chế độ khác xem theo `Nhóm sản xuất`, `Mùa vụ`. Suy luận: đây là màn **tổng hợp** của thu hoạch ghi ở nơi khác (công việc thu hoạch Pha 2 / ứng dụng nông hộ). **Hỏi lại:** ai ghi, ở đâu; "theo kế hoạch" là kế hoạch nào. Đề xuất cũ ("cán bộ nhập trên web") thay bằng: Pha 4 chỉ **xem**, ghi nhận do Pha 2.
- **Hỏi:** (a) Theo kế hoạch là theo kế hoạch nào (công việc thu hoạch của quy trình mùa vụ, kỳ dự báo)? (b) Khác là gì? (c) Ai ghi nhận: cán bộ nhóm SX trên web hay nông hộ trên ứng dụng?
- **Giả định chọn (đề xuất mặc định):** Không đoán — **form thu hoạch chưa đọc được**. Cần người dùng cho xem/mô tả. Tạm: cán bộ nhập trên web theo từng nông hộ.
- **Phương án khác:** nông hộ tự báo qua ứng dụng.
- **Chặn:** toàn bộ menu `thu-hoach` (TH-US-02); **liên quan Pha 2** (công việc thu hoạch).

### P4-Q08 🟠 — Lần thu hoạch, sản lượng, trạng thái (một phần mâu thuẫn đã giải)
- **Giải mâu thuẫn (đọc từ giao diện 27/11/2026):** hai bộ cột đã gặp là **hai chế độ** (theo kế hoạch / khác), không phải lỗi đọc. Các câu còn lại giữ nguyên.
- **Hỏi:** Lần thu hoạch đánh số tự động theo mùa vụ? Sản lượng nhập theo nông hộ hay theo vườn? Trạng thái `Chưa diễn ra` / `Đang tiến hành` / `Hoàn thành` chuyển theo ngày hay bấm? Sửa sản lượng sau hoàn thành?
- **Giả định chọn (đề xuất mặc định):** Lần = số thứ tự tự động trong mùa vụ; sản lượng theo nông hộ; trạng thái do người dùng bấm; hoàn thành thì khoá. **Mâu thuẫn nguồn:** hai bộ cột khác nhau của danh sách (xem `thu-hoach`).
- **Phương án khác:** theo vườn; trạng thái theo ngày.
- **Chặn:** TH-US-01, 02.

### P4-Q09 🔴 — Từ thu hoạch/thu mua sang nhập kho nông sản
- **Hỏi:** Phiếu thu mua `Hoàn thành` có tự sinh phiếu nhập kho nông sản? Thu hoạch (nhóm tự thu hoạch) tự nhập kho? Phiếu thu mua **không có ô kho nhận** — vậy chọn kho ở đâu?
- **Giả định chọn (đề xuất mặc định):** **Không tự sinh.** Thủ kho lập phiếu nhập loại `Nhập thu mua` / `Nhập thu hoạch`, **chọn chứng từ nguồn** (thu mua đã hoàn thành chưa nhập đủ), tự điền sản phẩm, số lượng, hạn; thủ kho chọn kho nhận, số lô. Căn cứ: đơn giản nhất, giữ nguyên form nguồn.
- **Phương án khác:** hoàn thành phiếu thu mua tự tạo phiếu nhập nháp vào kho mặc định; thêm ô kho nhận vào phiếu thu mua.
- **Chặn:** `nong-san-phieu-nhap` (NSNK-US-02), PTM, TH.

## J. Phiếu thu mua và công nợ

### P4-Q10 🔴 — "Số tiền còn nợ": nhập tay hay hệ thống tính?
- **Hỏi:** Form có ô nhập **Số tiền còn nợ** (bắt buộc) bên cạnh Tổng tiền (hệ thống tính), không có ô "đã trả". Còn nợ do người dùng nhập tay? Đã trả = tổng − còn nợ?
- **Giả định chọn (đề xuất mặc định):** **Nhập tay** lúc lập phiếu, `0 ≤ còn nợ ≤ tổng tiền`; đã trả = tổng − còn nợ. Tiền là đồng, số nguyên, không âm. Căn cứ: đúng form nguồn.
- **Phương án khác:** còn nợ = tổng − tổng các lần trả (bảng thanh toán như `Giao dịch thu` của dự án mẫu `trung-tam-day-them`, spec đã gỡ khỏi cây — bản cuối ở `ea5f502:spec/trung-tam-day-them/hoc-phi/`); phiếu lập với đã trả = 0.
- **Chặn:** PTM-US-01, PTM-BR-04; mô hình công nợ.

### P4-Q11 🔴 — Công nợ nông hộ trả thế nào?
- **Hỏi:** Số còn nợ nông hộ về sau được trả (đơn vị trả tiền nông hộ) ở đâu trong hệ thống? Phiếu `Hoàn thành` đã khoá thì ghi lần trả ở chỗ nào? Có màn công nợ nông hộ? (Nguồn **không thấy** màn nào cho việc này trong Pha 3–5.)
- **Giả định chọn (đề xuất mặc định):** **Ngoài bản đầu**: chỉ ghi số còn nợ trên phiếu; không có màn trả nợ. Chừa chỗ: bảng "lần thanh toán" của phiếu thu mua (theo mẫu `Giao dịch thu`) khi cần; khi đó còn nợ chuyển thành số tính.
- **Phương án khác:** làm ngay bảng thanh toán trên phiếu (mỗi lần trả một dòng, huỷ có lý do), và màn công nợ theo nông hộ.
- **Chặn:** PTM (mô hình còn nợ), báo cáo công nợ (nếu có ở pha khác).

### P4-Q12 ✅ — Phiếu "theo kế hoạch" khác "khác" ở đâu? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026, `ptm-ds-khac.txt`):** là hai chế độ danh sách có số đếm. Theo kế hoạch: có Kế hoạch thu mua, Đợt thu mua, Lần thu hoạch. **Khác: không có Kế hoạch, Đợt; có Lần thu hoạch và Vườn ao chuồng.** Nút `Thêm mới` riêng, một form chung. **Còn lại (giữ `⏳`):** ô Đợt/Lần thu hoạch bắt buộc hay không với phiếu `khác` (form chung đánh `*`); số lượng có bị chặn bởi sản lượng.
- **Hỏi:** Kế hoạch thu mua **không** bắt buộc nhưng Đợt thu mua* và Lần thu hoạch* bắt buộc — mâu thuẫn. Phiếu "khác" có kế hoạch/đợt không? Lần thu hoạch bắt buộc với cả hai? Số lượng thu mua có bị giới hạn bởi sản lượng thu hoạch/kế hoạch đợt?
- **Giả định chọn (đề xuất mặc định):** `Theo kế hoạch`: bắt buộc kế hoạch + đợt (kế hoạch `Đang tiến hành`); `Khác`: không có kế hoạch, đợt; **lần thu hoạch bắt buộc cả hai**; số lượng **không** bị chặn bởi sản lượng.
- **Phương án khác:** lần thu hoạch tuỳ chọn khi `Khác`; chặn tổng thu mua ≤ sản lượng thu hoạch của nông hộ.
- **Chặn:** PTM-BR-01, BR-09, PTM-AC-03.5.

### P4-Q13 🔴 — Phiếu `Hoàn thành` sửa hay huỷ được không?
- **Hỏi:** Hoàn thành rồi phát hiện sai giá/số lượng thì sao? Phiếu đã nhập kho thì sao?
- **Giả định chọn (đề xuất mặc định):** `Hoàn thành` **khoá** (không sửa, không xoá); sai thì lập phiếu điều chỉnh/phiếu mới. Phiếu nháp sửa, xoá được. Chỉ chọn được kế hoạch `Đang tiến hành`.
- **Phương án khác:** quyền "mở lại" khi chưa nhập kho và chưa trả nợ.
- **Chặn:** PTM-BR-06.

### P4-Q14 ✅ — "Kiểm tra chất lượng sản phẩm" gồm gì? (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026):** bấm mở hộp chỉ có **`Tỉ lệ đạt yêu cầu (%)*`**, nút `Hủy`, `Lưu`. **Còn lại (giữ `⏳`):** khoảng hợp lệ (0–100), tỉ lệ có ảnh hưởng số lượng/tiền hay chỉ ghi nhận (đề xuất: chỉ ghi nhận), không đạt có chặn `Hoàn thành`.
- **Hỏi:** Nội dung bên trong (nguồn chỉ thấy tên): kết quả Đạt/Không đạt? Tiêu chí? Ảnh/tệp? Không đạt thì chặn Hoàn thành hay giảm giá?
- **Giả định chọn (đề xuất mặc định):** Kết quả `Đạt`/`Không đạt` + ghi chú; **chỉ ghi nhận**, không chặn, không tính vào tiền.
- **Phương án khác:** theo bộ tiêu chí cấu hình; không đạt chặn hoàn thành; chất lượng quyết định giá.
- **Chặn:** PTM-US-02.

### P4-Q15 🟠 — "Sản phẩm phụ" là gì? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** `Thêm sản phẩm phụ` thêm một dòng **`Sản phẩm phụ*`** chọn từ danh sách (rỗng khi chưa chọn nhóm SX/mùa vụ). Số lượng, giá, ảnh hưởng tổng tiền **chưa thấy**.
- **Hỏi:** Sản phẩm phụ (nguồn có nút `Thêm sản phẩm phụ`) là gì (ví dụ lá, cọng)? Có số lượng, giá, tính vào tổng tiền? Nhập kho thế nào?
- **Giả định chọn (đề xuất mặc định):** Dòng gồm sản phẩm (danh mục), số lượng, giá; **tính vào tổng tiền** thanh toán; nhập kho như sản phẩm chính.
- **Phương án khác:** chỉ ghi nhận số lượng, không giá.
- **Chặn:** PTM-AC-02.2…02.4, tổng tiền.

### P4-Q16 🟡 — Mã phiếu thu mua; bên mua, bên bán
- **Hỏi:** Mã phiếu thu mua (ô xám, bắt buộc) tự sinh theo cấu hình như phiếu kho? Bên mua là đơn vị đang đăng nhập? Có bắt buộc tên phiếu (không tự sinh)?
- **Giả định chọn (đề xuất mặc định):** Mã tự sinh theo P3-Q15; bên mua = đơn vị hiện tại (tự điền); tên phiếu người dùng nhập.
- **Phương án khác:** nhập tay mã; bên mua là nhóm sản xuất.
- **Chặn:** PTM-BR-07.

## K. Phiếu yêu cầu bán hàng

### P4-Q17 ✅ — Ai tạo phiếu yêu cầu bán hàng, từ đâu? (NGƯỜI DÙNG ĐÃ CHỐT 28/11/2026)
- **Quyết định:** nông hộ tự đăng nhập web tạo phiếu, xem trạng thái phiếu của mình và **thấy phiếu thu mua của mình**. **Giả định:** trường phiếu = mùa vụ, vườn, sản phẩm, số lượng dự kiến, ngày dự kiến thu hoạch, ghi chú; phạm vi dữ liệu theo nông hộ gắn tài khoản. Chỉ Trồng trọt: đơn vị canh tác là vườn.
- **Hỏi:** Màn không có nút Thêm; có "Ngày gửi phiếu yêu cầu". Nông hộ gửi từ ứng dụng? Hay cán bộ nhập hộ? Phiếu chứa gì (số lượng muốn bán, giá mong muốn, ngày dự kiến)?
- **Giả định chọn (đề xuất mặc định):** Như P3-Q27: cán bộ nhập hộ trên web (cần nút Thêm); phiếu gồm vườn, sản phẩm, số lượng dự kiến, ngày dự kiến thu.
- **Phương án khác:** chỉ qua ứng dụng nông hộ về sau; web xem và xác nhận (đúng nguồn).
- **Chặn:** YCBH (nút Thêm, dữ liệu), ứng dụng nông hộ.

### P4-Q18 🔴 — Ai xác nhận? Xác nhận rồi sinh gì?
- **Hỏi:** Ai tiếp nhận và xác nhận? Xác nhận có tự tạo phiếu thu mua hay lịch thu mua?
- **Giả định chọn (đề xuất mặc định):** Người có quyền `confirm`; xác nhận **chỉ đổi trạng thái**, không tự tạo phiếu thu mua.
- **Phương án khác:** xác nhận tự tạo phiếu thu mua nháp (điền nông hộ, vườn, sản phẩm); gắn vào đợt thu mua.
- **Chặn:** YCBH-US-02, liên hệ PTM.

### P4-Q19 🟡 — Từ chối: lý do, gửi lại?
- **Hỏi:** Từ chối có bắt buộc lý do? Nông hộ gửi lại bằng phiếu mới? Đã xác nhận/từ chối có đổi lại?
- **Giả định chọn (đề xuất mặc định):** lý do bắt buộc; gửi lại = phiếu mới; không đổi lại.
- **Phương án khác:** mở lại phiếu từ chối khi nông hộ sửa.
- **Chặn:** YCBH-AC-02.4, 02.8.

### P4-Q20 ✅ — Đơn giá kế hoạch của đợt bằng 0: có tính là "đã có đơn giá" khi Chốt? (NGƯỜI DÙNG ĐÃ CHỐT 04/12/2026)
- **Quyết định (người dùng, 04/12/2026):** đơn giá `0` là **chưa có** giá — không chốt được kế hoạch khi có đợt đơn giá trống hoặc `0` (`KHTM-BR-07`, `KHTM-AC-02.9`, `02.10`, `KHTM-TB-06`). Giả định chọn cũ bên dưới **bị thay**, giữ để đối chiếu.
- **Hỏi:** Luật mới là chốt bị từ chối khi đợt chưa có đơn giá. Đợt đã điền đơn giá `0` đồng thì tính là đã có hay chưa có?
- **Giả định chọn (đề xuất — theo thẻ `procurement-plans.md` §0, người dùng chưa nêu):** `0` **là đã có giá** (chốt được); chỉ ô **để trống** mới là chưa có giá.
- **Phương án khác:** `0` coi như chưa có giá, chặn chốt. *(Phương án người dùng chọn 04/12/2026.)*
- **Chặn:** `KHTM-AC-02.9`.

### P4-Q21 🟡 — Kế hoạch đã chốt có đợt đơn giá `0` (chốt khi luật cũ còn coi `0` là đã có giá)
- **Hỏi:** Từ 04/12/2026 đơn giá `0` là chưa có giá (P4-Q20). Kế hoạch đã chốt **trước** ngày đó có đợt đơn giá `0` xử lý thế nào?
- **Giả định chọn (đề xuất — theo cách đã làm với kế hoạch chốt trước 02/12/2026 thiếu giá, ghi ở `ke-hoach-thu-mua` §8; người dùng chưa nêu):** giữ nguyên trạng thái, không đường sửa giá, không tự mở lại kế hoạch.
- **Đã áp theo khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận):** kế hoạch đã chốt có đợt đơn giá `0` hoặc `null` **giữ nguyên, không mở lại**. **Vẫn là giả định 🟡**, không phải quyết định của người dùng. Hệ quả ghi ở phiếu thu mua: phiếu thuộc đợt đó điền sẵn giá `0`, người dùng sửa được (`PTM-BR-05`, `PTM-AC-01.24`).
- **Phương án khác:** cho mở lại kế hoạch đó về `Khởi tạo` để điền giá; hoặc cho sửa riêng đơn giá đợt `0` sau chốt.
- **Chặn:** không chặn luật mới; chỉ dữ liệu đã có.

### P4-Q22 🟡 — Ô đơn giá đợt kế hoạch: dạng nhập và trần (KHUYẾN NGHỊ PHIÊN CHÍNH THEO UỶ QUYỀN, 2026-12-07 — người dùng chưa xác nhận)
- **Hỏi:** Ô đơn giá kế hoạch nhận dạng số nào? `0,00`, `0.0` tính là gì với việc "chưa có đơn giá"? Số lớn nhất nhận được là bao nhiêu?
- **Giả định chọn (khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07):** (a) `0,00` và `0.0` là **giá trị `0`** → tính là **chưa có đơn giá** (nhắc, chặn chốt — `KHTM-BR-07`, `KHTM-AC-01.17`); (b) ô chỉ nhận **số nguyên đồng** (`KHTM-AC-01.8`), dạng có phần thập phân bị báo sai dạng; (c) **trần ô nhập 9.007.199.254.740.991 đồng** (giới hạn số chính xác của trình duyệt), **máy chủ trần 9.999.999.999.999.999 đồng** (`KHTM-BR-09`, `KHTM-AC-01.18`, `KHTM-TB-07`). Căn cứ: khuyến nghị của phiên chính, spec không có căn cứ nguồn riêng.
- **Còn mở nhỏ (🟡, đang đọc theo chữ của khuyến nghị):** (a) và (b) đặt cạnh nhau cho `0,00`/`0.0` hai kết quả có thể khác nhau ở thao tác **Lưu** — đang ghi: nhắc đếm chúng là chưa có giá, còn `Lưu` báo sai dạng vì có phần thập phân (`KHTM-AC-01.8`). Nếu người dùng muốn `0,00`/`0.0` **chấp nhận và lưu thành `0`** thì sửa `KHTM-AC-01.8`, `KHTM-BR-09`. Chưa rõ trần vượt thì ô **chặn ngay khi gõ** hay **báo ở `Lưu`** (spec chỉ ghi: không lưu được, báo đúng ô).
- **Phương án khác:** nhận số có phần thập phân rồi làm tròn; trần máy chủ cũng là trần ô.
- **Chặn:** không chặn thi công; `KHTM-AC-01.8`, `01.17`, `01.18`.

### P4-Q23 🟡 — Giá thu mua `0` ở phiếu thu mua (KHUYẾN NGHỊ PHIÊN CHÍNH THEO UỶ QUYỀN, 2026-12-07 — người dùng chưa xác nhận)
- **Hỏi:** Phiếu thu mua có cho giá thu mua `0` (hàng tặng, khuyến mãi) không? Điền sẵn từ đợt kế hoạch có giá `0` thì sao?
- **Giả định chọn (khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07):** **Có** — giá `0` nhập và hoàn thành được; `PTM-BR-03` "không âm" **giữ nguyên**; chỉ **để trống** mới là thiếu giá. Khi điền sẵn từ đợt kế hoạch có giá `0` (kế hoạch chốt trước 04/12/2026, P4-Q21) thì **điền `0`**, người dùng sửa được. Khác với đơn giá kế hoạch (`0` là chưa có giá — P4-Q20).
- **Phương án khác:** phiếu cũng coi `0` là thiếu giá, chặn hoàn thành; hoặc để ô trống khi đợt có giá `0`.
- **Chặn:** `PTM-BR-16`, `PTM-BR-05`, `PTM-AC-01.9`, `01.23`, `01.24`.

---

# PHA 5 — Kho nông sản

Các câu P3-Q02…Q08, Q10, Q12…Q17 áp cho nông sản trừ khi câu dưới nói khác.

### P5-Q01 🔴 — Luật kho vật tư có áp y nguyên cho nông sản không?
- **Hỏi:** Có dùng chung các quyết định ở A (lô, chọn lô, âm kho, Lưu/Ghi sổ, sửa/huỷ, đơn vị, mã) cho nông sản?
- **Giả định chọn (đề xuất mặc định):** Có, y nguyên (`_chung-kho`); khác biệt chỉ ở các câu dưới. Trả lời P3-Q01…Q08 một lần cho cả hai.
- **Phương án khác:** nông sản có luật riêng (ví dụ cho âm kho vì thu hoạch nhập chậm).
- **Chặn:** mọi menu Pha 5.

### P5-Q02 🔴 — "Phân loại sản phẩm": là gì, có tách tồn? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** là **công tắc** `Quản lý theo Phân loại sản phẩm`: "**Bắt buộc ghi nhận phân cấp** Phân loại sản phẩm nông sản khi Nhập kho/Xuất kho/Điều chuyển kho/Kiểm kê kho" (tài khoản đọc: tắt). Danh mục phân loại có **nhiều cấp**. **Chưa biết:** danh mục do ai khai (Pha 1?), tồn có tách theo phân loại, tồn đầu kỳ có bắt buộc.
- **Hỏi:** Cột `Phân loại sản phẩm` ở nhập, xuất, và mục cấu hình `Quản lý theo Phân loại sản phẩm`. Phân loại là gì (loại 1/2/3, theo chất lượng)? Danh mục do ai khai (Pha 1 hay trong kho)? Bật thì tồn tách riêng theo phân loại?
- **Giả định chọn (đề xuất mặc định):** Phân loại là danh mục (do Pha 1 hoặc cấu hình) nêu **cấp chất lượng**; bật cấu hình thì tồn tách theo (kho, sản phẩm, lô, phân loại); tắt thì không hiện ô.
- **Phương án khác:** phân loại chỉ là nhãn trên dòng, không tách tồn.
- **Chặn:** nhập/xuất/kiểm kê/tồn đầu kỳ nông sản; **cần danh mục ở Pha 1** (báo BA Pha 1).

### P5-Q03 ✅ — "Quản lý kho theo mùa vụ" và cột Mùa vụ (ĐÃ TRẢ LỜI)
- **Trả lời (đọc từ giao diện 27/11/2026):** công tắc `Theo dõi kho theo mùa vụ` — "cho phép theo dõi **nhập, xuất, kiểm kê, tồn kho đầu kỳ** theo từng mùa vụ": mùa vụ là **một chiều của tồn** (không chỉ thuộc tính lô). Vật tư cũng có công tắc này (và `xuất âm theo mùa vụ`). **Đề xuất cũ ("thuộc tính của lô") bỏ.** Còn lại: ô chọn mùa vụ ở form nhập/xuất **vật tư** (chưa thấy) — xem P3-Q32.
- **Hỏi:** Cột Mùa vụ ở dòng nhập nông sản và mục cấu hình quản lý theo mùa vụ: tồn có tách theo mùa vụ để truy xuất nguồn gốc? Mùa vụ bắt buộc?
- **Giả định chọn (đề xuất mặc định):** Mùa vụ là **thuộc tính của lô** (một lô một mùa vụ), tuỳ chọn khi cấu hình tắt, bắt buộc khi bật; xuất chọn theo lô nên mùa vụ đi theo. Không chặn mùa vụ khác nhóm SX của kho.
- **Phương án khác:** mùa vụ là chiều tồn riêng; luôn bắt buộc.
- **Chặn:** NSNK-AC-01.6, 01.7.

### P5-Q04 🟠 — Cấu hình kho nông sản: kho nhóm SX, kho nông hộ
- **Hỏi:** Công tắc `Sử dụng Kho Nhóm sản xuất` bật thì có gì mới ở form kho (ô chọn nhóm SX nguồn không thấy)? Kho nông hộ (ảo) tạo khi nào? Mục "mã kho (cho kho vật lý)" có ẩn khi kho công ty là ảo?
- **Giả định chọn (đề xuất mặc định):** Bật → form kho có ô chọn nhóm SX (tuỳ chọn); kho nông hộ chỉ làm kho ảo **người dùng tự thêm**; kho ảo dùng mã tự khai.
- **Phương án khác:** tự sinh kho ảo theo nhóm SX/nông hộ (cần Pha 1).
- **Chặn:** NSCH, NSKH-AC-01.3…01.4; liên P3-Q18.

### P5-Q05 🔴 — Nhập kho nông sản: loại, nguồn, liên kết thu mua/thu hoạch
- **Hỏi:** (a) Loại `Nhập thu mua`, `Nhập thu hoạch`, `Nhập từ Nhóm sản xuất`: do người dùng chọn hay hệ thống sinh? Có bắt buộc chọn chứng từ nguồn? (b) `Nguồn nhập/Đối tượng giao` (Đại lý, Nông hộ liên kết, NCC/Đối tác ngoài) quan hệ với loại nghiệp vụ? (c) `Nhập thu hoạch` ai ghi, vào kho nào?
- **Giả định chọn (đề xuất mặc định):** (a) **tay tạo nhưng buộc chọn chứng từ nguồn** (phiếu thu mua `Hoàn thành` / lần thu hoạch), số lượng cộng dồn không vượt nguồn; (b) nguồn nhập là ô riêng, bắt buộc, không ràng với loại; (c) thủ kho lập, chọn kho nhận.
- **Phương án khác:** hệ thống tự sinh; không liên kết (tự nhập).
- **Chặn:** NSNK-US-02; liên P4-Q09.

### P5-Q06 🔴 — "Chờ duyệt kho nhận": ai duyệt, khi nào phiếu rơi vào trạng thái này? (đã biết điều kiện điều chuyển)
- **Đã biết (đọc từ giao diện 27/11/2026):** điều chuyển nông sản chỉ lập khi có **≥ 2 kho vật lý đang hoạt động** (và kho công ty cấu hình vật lý); kho ảo không tham gia. Chưa thấy ai duyệt.
- **Hỏi:** Phiếu nhập nông sản có trạng thái `Chờ duyệt kho nhận`. Khi nào phiếu vào đó (nhập điều chuyển? nhập từ nhóm SX? tất cả)? Ai duyệt (thủ kho/người phụ trách kho nhận)? Duyệt = ghi sổ? Có duyệt một phần số lượng?
- **Giả định chọn (đề xuất mặc định):** Chỉ `Nhập điều chuyển` và `Nhập từ Nhóm sản xuất` vào `Chờ duyệt kho nhận`; **người có quyền `receive-approve`** (gán cho người phụ trách kho nhận); duyệt = ghi sổ cả phiếu, không duyệt một phần.
- **Phương án khác:** duyệt từng dòng/số lượng thực nhận (thiếu thì ghi chênh lệch); chỉ người phụ trách kho (cột `Người phụ trách` của kho) duyệt được.
- **Chặn:** NSNK-US-03, NSDC.

### P5-Q07 🟠 — Hàng đang chuyển và khi kho nhận từ chối
- **Hỏi:** Hàng đã xuất khỏi kho gửi nhưng chưa duyệt: thuộc kho nào? Kho nhận từ chối (hay không phản hồi) thì sao?
- **Giả định chọn (đề xuất mặc định):** Không thuộc kho nào (kho gửi đã trừ); từ chối kèm lý do → hàng hoàn về kho gửi bằng chứng từ ngược tự sinh; không có hạn chờ.
- **Phương án khác:** kho gửi vẫn giữ tồn tới khi kho nhận duyệt (xuất khi duyệt); tự quá hạn.
- **Chặn:** NSDC-BR-03.

### P5-Q08 ✅ — "Xuất cho DNLK": có xuyên đơn vị không? (ĐÃ CHỐT 28/11/2026, ADR-0176)
- **Quyết định:** **không xuyên đơn vị**; "Xuất cho DNLK", "Nhập từ Nhóm sản xuất", "Chờ duyệt kho nhận" nằm trong cùng đơn vị (dữ liệu theo đơn vị phẳng của Core). Thông báo chỉ trong ứng dụng. Phiên bản cũ của câu giữ bên dưới.
- **Hỏi:** DNLK (doanh nghiệp liên kết) có phải đơn vị khác trong hệ thống (có dữ liệu riêng)? `Xuất cho DNLK` có tạo phiếu `Chờ duyệt kho nhận` ở đơn vị kia? Bảng mã phiếu ghi "dành cho toàn bộ DNLK" — bộ mã dùng chung nhiều DNLK?
- **Giả định chọn (đề xuất mặc định):** **Không xuyên đơn vị ở bản đầu**: `Xuất cho DNLK` chỉ ghi nhận xuất ra ngoài, không tạo gì bên kia; `Chờ duyệt kho nhận` chỉ giữa hai kho cùng đơn vị. Mã phiếu theo từng đơn vị.
- **Phương án khác:** liên thông hai đơn vị (cần kiến trúc dữ liệu chung giữa đơn vị — Core hiện tách dữ liệu theo đơn vị).
- **Chặn:** NSXK, NSNK-US-03, cấu hình mã; **việc của architect** nếu chọn phương án khác.

### P5-Q09 🟠 — Xuất huỷ: lý do và duyệt
- **Hỏi:** Cột `Lý do hủy*` luôn bắt buộc hay chỉ với `Xuất hủy`? Lý do là chữ tự do hay danh mục? Xuất huỷ cần người khác duyệt?
- **Giả định chọn (đề xuất mặc định):** Bắt buộc chỉ khi loại `Xuất hủy`; chữ tự do từng dòng; không cần duyệt.
- **Phương án khác:** danh mục lý do huỷ; xuất huỷ phải duyệt.
- **Chặn:** NSXK-AC-01.2…01.3, 01.8.

### P5-Q10 🟠 — Nghĩa các loại xuất nông sản; bán hàng ở đâu?
- **Hỏi:** `Xuất sử dụng`, `Xuất trả`, `Xuất khác`, `Xuất thu mua` nghĩa là gì? Nông sản **bán cho khách** ghi ở loại nào (nguồn không thấy chức năng bán hàng đầu ra)?
- **Giả định chọn (đề xuất mặc định):** Cần người dùng mô tả; bán ra ngoài tạm dùng `Xuất khác` kèm ghi chú.
- **Phương án khác:** thêm menu bán hàng/đơn xuất bán (ngoài phạm vi hiện tại).
- **Chặn:** nhãn loại; NSXK-BR-03.

### P5-Q11 ✅ — Hạn sử dụng và lô ở nông sản (ĐÃ TRẢ LỜI phần chính)
- **Trả lời (đọc từ giao diện 27/11/2026):** lô và hạn là **hai công tắc riêng**: `Quản lý theo lô hàng` (nông sản: bật; bắt buộc nhập số lô) và `Quản lý hạn sử dụng / Hạn bảo quản nông sản` (nông sản: tắt; "theo dõi tuổi đời và cảnh báo nông sản suy giảm/quá hạn bảo quản"). **Còn lại:** bật hạn thì bắt buộc nhập hạn ở dòng? (đề xuất: bắt buộc).
- **Hỏi:** Hạn sử dụng **không bắt buộc** ở dòng nhập nông sản (vật tư thì bắt buộc). Đúng ý? Phụ thuộc mục cấu hình `Quản lý lô và hạn sử dụng`? Tắt thì tồn không theo lô?
- **Giả định chọn (đề xuất mặc định):** Lô bắt buộc, hạn tuỳ chọn; **không có công tắc tắt** ở bản đầu.
- **Phương án khác:** công tắc như nguồn: tắt thì tồn theo (kho, sản phẩm).
- **Chặn:** NSNK-AC-01.4, NSTK-AC-01.3; liên P3-Q02.

### P5-Q12 🟠 — Tồn đầu kỳ nông sản: có chốt sổ năm không? (đã biết một phần)
- **Đã biết (đọc từ giao diện 27/11/2026):** hộp Khai báo nông sản **có `Lưu nháp` và `Chốt sổ`** như vật tư; danh sách nông sản **không có nút `Chuyển tự động`** (kết chuyển). Các cột Loại nghiệp vụ, Kỳ chốt, Số vật tư, Người phụ trách cũng không có ở danh sách. **Còn lại:** nông sản có kết chuyển năm không (đề xuất: có, làm như vật tư).
- **Hỏi:** Nông sản không có `Loại nghiệp vụ`, `Kỳ chốt`, `Chuyển tự động`, và bộ lọc loại nhập/xuất nông sản không có `Chốt sổ năm tài chính` (vật tư có) — nhưng trạng thái `Đã chốt sổ` vẫn có. Nông sản chốt sổ năm như vật tư, hay chỉ khai báo một lần?
- **Giả định chọn (đề xuất mặc định):** Chốt sổ năm **làm như vật tư** (P3-Q23); chỉ khác giao diện.
- **Phương án khác:** nông sản chỉ khai báo lần đầu, không chốt năm (tồn liên tục qua năm).
- **Chặn:** NSTK-US-02.

### P5-Q13 🟡 — Kiểm kê nông sản: hao hụt, lý do
- **Hỏi:** Nông sản tươi hao tự nhiên — lý do chênh lệch bắt buộc, có danh mục lý do (hao hụt, hư hỏng, nhầm lẫn…)?
- **Giả định chọn (đề xuất mặc định):** Bắt buộc lý do, chữ tự do.
- **Phương án khác:** danh mục lý do; ngưỡng hao hụt cho phép.
- **Chặn:** NSKK-AC-01.2.

### P5-Q14 🟡 — Tệp của điều chuyển nông sản nằm ở phiếu nào; người duyệt kho nhận có xem được không?
- **Hỏi:** Điều chuyển nông sản sinh hai chứng từ (`Xuất điều chuyển` đã ghi sổ, `Nhập điều chuyển` chờ kho nhận duyệt). Tệp đính ở phiếu nào, và người duyệt kho nhận có cần xem tệp không?
- **Giả định chọn (đề xuất — theo ADR-0184, người dùng chưa xác nhận):** tệp nằm ở **phiếu điều chuyển**; chứng từ hệ thống sinh kèm (kể cả `Nhập điều chuyển`) **không có tệp**. Người duyệt kho nhận chỉ có quyền duyệt mà không có quyền xem phiếu điều chuyển thì **không xem được tệp**.
- **Phương án khác:** hiện tệp của phiếu điều chuyển ngay trên phiếu nhập chờ duyệt; hoặc cấp quyền xem tệp cho người duyệt.
- **Chặn:** `NSDC-AC-01.12`.

---

# Tệp đính kèm của chứng từ (chung Pha 3, 4, 5)

## M. Bộ loại tệp

*Ai trả lời cả hai câu:* người dùng. Quyết định đã có: 10 tệp mỗi chứng từ, 50 MB mỗi tệp, một bộ chung (`KHO-BR-23`). Danh sách loại tệp đang nhận ở [`../../../docs/contracts/du-an/document-attachments.md`](../../../docs/contracts/du-an/document-attachments.md) §1.

### P3-Q33 🟠 — Nhận `.doc` (Word cũ)?
- **Hỏi:** Người dùng nêu `.doc` trong bộ loại tệp chung. Core hiện không nhận diện được `.doc`; nhận được thì phải sửa bộ nhận diện kiểu tệp của Core (một lượt thi công và một lượt review Core, chỉ module `nong-nghiep` dùng). Có nhận `.doc` không?
- **Giả định chọn (theo ADR-0184, tạm thời):** **chưa nhận** `.doc`; tải `.doc` lên bị từ chối `KHO-TB-09`. Người dùng lưu sang `.docx` hoặc pdf trước khi đính.
- **Phương án khác:** nhận `.doc` (phải sửa Core).
- **Chặn:** `KHO-BR-23`; điều chuyển vật tư (nguồn từng liệt kê `.doc`).

### P3-Q34 🟡 — Thêm `xlsx` và `csv` vào bộ chung?
- **Hỏi:** Theo nguồn, nhập nông sản, kiểm kê và tồn đầu kỳ nông sản từng nhận `xlsx`, điều chuyển vật tư từng nhận `csv`. Bộ chung người dùng nêu không có hai loại này. Có thêm `xlsx` và/hoặc `csv` không?
- **Giả định chọn (theo ADR-0184, tạm thời):** **không thêm**; người dùng đổi bảng tính sang pdf trước khi đính. Tệp `xlsx`/`csv` đã gắn từ trước vẫn xem và tải được.
- **Phương án khác:** thêm `xlsx`; thêm cả `csv` (`csv` là loại Core kiểm yếu nhất — chỉ biết là văn bản thuần, phân loại theo đuôi).
- **Chặn:** `KHO-BR-23`.

---

# Việc đọc giao diện còn dở

Đã đọc (27/11/2026): cấu hình kho vật tư và nông sản (ba tab, công tắc); hộp `Khai báo`, `Chuyển tự động` (Kết chuyển kho) của tồn đầu kỳ vật tư; hộp `Khai báo` tồn đầu kỳ nông sản; hộp `Khai báo` kiểm kê vật tư và `Thêm mới` kiểm kê nông sản; hai chế độ của Thu hoạch và Phiếu thu mua; hộp kiểm tra chất lượng, thêm sản phẩm phụ; hộp thêm kế hoạch/đợt thu mua; màn điều chuyển nông sản và vật tư; ô chọn nhóm sản xuất.

**Chưa đọc được** vì tài khoản đọc không có dữ liệu (danh sách rỗng, cột `Thao tác` không hiện): chi tiết và nút duyệt/từ chối của yêu cầu cấp phát và yêu cầu bán hàng; nút `Lấy dữ liệu sổ sách` khi đã có tồn; thao tác trên dòng `Đang kiểm kê`; điều chuyển có dữ liệu (trạng thái `Chờ duyệt kho nhận`). Các câu P3-Q25 (tác động của Chốt sổ), P3-Q27…Q30, P4-Q17…Q19, P5-Q06…Q07 vì vậy **phải hỏi người dùng** hoặc cần tài khoản có dữ liệu mẫu.
