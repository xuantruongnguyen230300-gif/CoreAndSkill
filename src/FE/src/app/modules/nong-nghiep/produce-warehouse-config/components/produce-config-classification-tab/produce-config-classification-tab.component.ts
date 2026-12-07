import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { CLASSIFICATION_NAME_MAX, type DraftNode } from '../../models/classification.model';
import type { ProduceConfigStore } from '../../state/produce-config.store';

/**
 * Tab *Phân loại sản phẩm* của trang Cấu hình kho nông sản (spec màn 70): cây HAI cấp, dùng lại mẫu của trình dựng cấu trúc (màn 53) —
 * `<ol>` lồng nhau, nút thu/mở kiểu disclosure, nút Lên/Xuống, không kéo thả, không `role="tree"` — nhưng nhẹ hơn: mỗi nút là ô Tên,
 * ô Hoạt động và vài nút; nút cấp 2 không có đường thêm cấp 3. Component dumb về nghiệp vụ: đọc `ProduceConfigStore.classification` qua
 * `input()`; xoá nút có con cần hộp xác nhận nên chỉ phát `removeRequested`. Ô tên KHÔNG thuộc `FormGroup` của trang, Enter trong ô
 * không gửi form.
 */
@Component({
  selector: 'app-produce-config-classification-tab',
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCheckbox,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produce-config-classification-tab.component.html',
  styleUrl: './produce-config-classification-tab.component.scss',
})
export class ProduceConfigClassificationTab {
  readonly store = input.required<ProduceConfigStore>();
  /** Xoá nút có con: trang mở hộp xác nhận `danger` rồi gọi `remove`. */
  readonly removeRequested = output<DraftNode>();
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly nameMax = CLASSIFICATION_NAME_MAX;

  constructor() {
    // Sau khi thêm nút hay đổi chỗ: đưa focus về ô tên của nút mới, hay nút vừa đổi chỗ (QT-AC-02).
    effect(() => {
      const cls = this.store().classification;
      const target = cls.focusKey();
      if (target === null) return;
      afterNextRender(
        () => {
          const [key, action] = target.split(':');
          const row = this.host.querySelector<HTMLElement>(`[data-node-key="${key}"]`);
          const el = row?.querySelector<HTMLElement>(
            action === undefined ? 'input[data-role="name"]' : `[data-role="${action}"]`,
          );
          (el && !el.hasAttribute('disabled')
            ? el
            : row?.querySelector<HTMLElement>('input[data-role="name"]'))?.focus();
          cls.focusKey.set(null);
        },
        { injector: this.injector },
      );
    });
  }

  protected editable(): boolean {
    return this.store().canEdit();
  }

  protected onName(key: string, event: Event): void {
    this.store().classification.rename(key, (event.target as HTMLInputElement).value);
  }

  /** Xoá: nút rỗng xoá ngay; nút có con hỏi trước (C6). */
  protected askRemove(node: DraftNode): void {
    if (node.children.length === 0) this.store().classification.remove(node.key);
    else this.removeRequested.emit(node);
  }

  protected nameLabel(key: string): string {
    return this.store().classification.number(key);
  }
}
