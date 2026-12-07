import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Đơn vị nằm TRONG khung ô số (spec màn 52 và `FormField.md`: khe `[coreSuffix]` nhận "hậu tố (đơn vị)"), thay cho ô chỉ đọc đứng
 * riêng: `<app-unit-suffix coreSuffix [unit]="đơn vị đã dịch" />` đặt làm con trực tiếp của `core-form-field`. Chữ lấy màu
 * hậu tố của khung (`affix-color`), không xuống dòng, không co. Component dumb: chỉ vẽ chữ.
 */
@Component({
  selector: 'app-unit-suffix',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ unit() }}`,
  styles: `
    :host {
      flex: none;
      white-space: nowrap;
      user-select: none;
    }
  `,
})
export class UnitSuffixComponent {
  /** Chữ đơn vị đã dịch ("kg", "ha"). */
  readonly unit = input.required<string>();
}
