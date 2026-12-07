import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayFileSizePipe } from '../../../../../shared/pipes/format/format-pipes';
import {
  ATTACHMENT_HINT_KEY,
  type AttachedFile,
  type AttachmentFormat,
  type AttachmentKind,
  type AttachmentSpec,
  attachmentAccept,
  attachmentFormatsText,
  checkAttachment,
} from '../../models/file-attachment.model';

/**
 * Khối tệp đính kèm tạm ghép (spec màn 44, K6) — `FileUpload` đã rút khỏi danh sách component Core nên chưa có component
 * chọn nhiều tệp. Ghép từ `FormField`, `Button`, `Icon` và `<input type="file" multiple>` thật theo cùng luật truy cập với
 * hộp nhập tệp của Core: ô thật ẩn về hình nhưng KHÔNG `display: none`, ngoài thứ tự Tab; điểm dừng là nút "Chọn tệp…".
 * Danh sách tệp là `model` (hai chiều): form sở hữu danh sách, khối thêm tệp hợp lệ và gỡ tệp. Tệp sai đuôi hay quá cỡ bị
 * từ chối riêng từng tệp, lỗi nêu tên tệp và lý do; tệp hợp lệ khác vẫn nhận. Việc tải lên máy chủ không ở đây: chứng từ kho và phiếu
 * thu mua tải lúc bấm Lưu qua `DocumentAttachmentsStore` (thẻ `document-attachments.md` §2). Màn danh mục chọn loại bằng `kind`
 * (`image`, `pdf`); chứng từ chọn bằng `formats` (đuôi nhận theo từng loại, `jpeg` nhận cả `.jpg` lẫn `.jpeg`) và `maxFiles`.
 * 🚧 Mức tối thiểu, ở `nong-nghiep/shared/`; chưa nâng lên Core (chờ người dùng quyết — *Cần chốt chung* 6).
 */
@Component({
  selector: 'app-file-attachments',
  imports: [CoreButton, CoreFormField, CoreIcon, CoreTooltip, DisplayFileSizePipe, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './file-attachments.component.html',
  styleUrl: './file-attachments.component.scss',
})
export class FileAttachmentsComponent {
  /** Nhãn của ô — "Hình ảnh", "Tài liệu đính kèm" — đã dịch. */
  readonly label = input.required<string>();
  readonly kind = input<AttachmentKind>('image');
  /** Kiểu nhận của một loại chứng từ; có giá trị thì thay `kind`. */
  readonly formats = input<readonly AttachmentFormat[] | null>(null);
  /** Số tệp tối đa của danh sách; `null` là không giới hạn ở trình duyệt (máy chủ vẫn phán quyết). */
  readonly maxFiles = input<number | null>(null);
  /** Đang lưu: không chọn thêm, không gỡ tệp. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Lỗi từ bên ngoài đã dịch — thiếu tệp bắt buộc (`CH-TB-04`), lỗi của máy chủ. */
  readonly error = input<string | null>(null);
  /** Tệp hiện có: đã lưu và vừa chọn. */
  readonly files = model<readonly AttachedFile[]>([]);

  private readonly translate = inject(TranslateService);
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');
  private readonly rejections = signal<readonly string[]>([]);
  private nextKey = 0;

  private readonly spec = computed<AttachmentSpec>(() => this.formats() ?? this.kind());
  protected readonly accept = computed(() => attachmentAccept(this.spec()));
  /** Hướng dẫn dưới ô: khoá dịch và tham số — loại có sẵn dùng câu cố định, chứng từ nêu kiểu nhận và số tệp. */
  protected readonly hint = computed(() => {
    const formats = this.formats();
    if (formats === null) return { key: ATTACHMENT_HINT_KEY[this.kind()], params: {} };
    const max = this.maxFiles();
    return {
      key:
        max === null ? 'nongNghiep.chung.tep.huongDanDinhDang' : 'nongNghiep.chung.tep.huongDanDinhDangSoTep',
      params: { dinhDang: attachmentFormatsText(formats), soTep: max },
    };
  });
  /** Lỗi hiện dưới khối: tệp bị từ chối trước, rồi lỗi từ bên ngoài. */
  protected readonly errorText = computed(() => {
    const own = this.rejections();
    return own.length > 0 ? own.join(' ') : this.error();
  });

  protected choose(): void {
    this.picker().nativeElement.click();
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files ?? []);
    // Xoá giá trị để chọn lại đúng tệp vừa gỡ vẫn phát `change`.
    input.value = '';
    const accepted: AttachedFile[] = [];
    const refused: string[] = [];
    const max = this.maxFiles();
    for (const file of picked) {
      const verdict = checkAttachment(file, this.spec());
      if (verdict !== 'ok') {
        const khoa =
          verdict === 'format'
            ? 'nongNghiep.chung.tep.loiDinhDang'
            : 'nongNghiep.chung.tep.loiQuaCo';
        refused.push(this.translate.instant(khoa, { tenTep: file.name }) as string);
      } else if (max !== null && this.files().length + accepted.length >= max) {
        refused.push(
          this.translate.instant('nongNghiep.chung.tep.loiQuaSoTep', {
            tenTep: file.name,
            soTep: max,
          }) as string,
        );
      } else {
        accepted.push({ key: `new-${this.nextKey++}`, name: file.name, size: file.size, file });
      }
    }
    this.rejections.set(refused);
    if (accepted.length > 0) this.files.update((cu) => [...cu, ...accepted]);
  }

  protected remove(key: string): void {
    this.rejections.set([]);
    this.files.update((cu) => cu.filter((f) => f.key !== key));
  }
}
