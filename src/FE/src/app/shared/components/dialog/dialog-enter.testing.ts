/**
 * Dùng chung cho spec của hộp thoại có form — Design/Components/Dialog.md, mục *Hộp thoại có form*.
 *
 * Trình duyệt gửi form khi người dùng gõ Enter trong một ô nhập một dòng bằng cách "bấm" vào NÚT GỬI MẶC ĐỊNH
 * của form: nút submit đầu tiên theo thứ tự cây, tính cả nút nằm ngoài thẻ `<form>` mà gắn bằng thuộc tính
 * `form`. Sự kiện phím tự dựng trong spec không kích hoạt cơ chế đó (sự kiện không đáng tin), nên spec mô phỏng
 * đúng hành động của trình duyệt: tìm nút gửi mặc định rồi bấm. Nút chính `loading`/`disabled` chặn cú bấm đó
 * ở pha capture (`Button.md`) — vì vậy "Enter không gửi khi đang tải" được kiểm bằng chính hàm này.
 */
export function nutGuiMacDinh(form: HTMLFormElement): HTMLButtonElement | null {
  const nut = Array.from(form.elements).find(
    (e): e is HTMLButtonElement => e instanceof HTMLButtonElement && e.type === 'submit',
  );
  return nut ?? null;
}

/** Mô phỏng Enter trong một ô nhập một dòng của `form`; ném lỗi nếu form không có nút gửi mặc định. */
export function enterTrongO(form: HTMLFormElement): void {
  const nut = nutGuiMacDinh(form);
  if (!nut) throw new Error(`Form "${form.id}" không có nút gửi mặc định — Enter sẽ không gửi gì`);
  nut.click();
}
