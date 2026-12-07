import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { addressText } from '../../../shared/models/address.model';
import { WAREHOUSE_SCREEN } from '../../models/warehouse-screen.model';
import {
  WAREHOUSE_STATUS_TAGS,
  WAREHOUSE_TYPE_TAGS,
  type Warehouse,
} from '../../models/warehouse.model';

/**
 * Hộp xem kho (spec màn 62; K8): `Dialog` `lg`, `Descriptions` hai cột — mục theo form, địa chỉ một chuỗi, Loại kho và Trạng thái
 * là `core-tag`, nhóm *Thông tin hệ thống*; chân [Đóng] · [Sửa…] (khi có quyền Sửa). Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-warehouse-view-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-dialog
      [open]="record() !== null"
      size="lg"
      [title]="k('detail.title') | translate"
      initialFocus="container"
      (closed)="closed.emit()"
    >
      @if (record(); as r) {
        <dl coreDescriptions [columns]="2">
          <div coreDescription [label]="k('form.field.code') | translate">
            {{ r.code }}
          </div>
          <div coreDescription [label]="k('form.field.name') | translate">
            {{ r.name }}
          </div>
          <div coreDescription [label]="k('form.field.type') | translate">
            <core-tag [tone]="typeTag().tone">{{ typeTag().labelKey | translate }}</core-tag>
          </div>
          <div
            coreDescription
            [label]="k('form.field.manager') | translate"
          >
            {{ r.responsibleUserName | coreText }}
          </div>
          @if (produce) {
            <div coreDescription [label]="k('column.level') | translate">
              {{ (r.productionGroupId === null ? k('level.company') : k('level.group')) | translate }}
            </div>
            @if (r.productionGroupName) {
              <div coreDescription [label]="k('form.field.group') | translate">
                {{ r.productionGroupName }}
              </div>
            }
          }
          <div coreDescription [label]="k('column.address') | translate" [full]="true">
            {{ address() | coreText }}
          </div>
          <div coreDescription [label]="k('form.field.area') | translate">
            {{ r.areaM2 | coreNumber: { maximumFractionDigits: 2 } }}
          </div>
          <div
            coreDescription
            [label]="k('form.field.capacity') | translate"
          >
            {{ r.capacityTons | coreNumber: { maximumFractionDigits: 2 } }}
          </div>
          <div
            coreDescription
            [label]="k('form.field.description') | translate"
            [full]="true"
            [multiline]="true"
          >
            {{ r.description | coreText }}
          </div>
          <div coreDescription [label]="'nongNghiep.chung.trangThai.nhan' | translate">
            <core-tag [tone]="statusTag().tone">{{ statusTag().labelKey | translate }}</core-tag>
          </div>
        </dl>
        <h3 class="warehouse-view__title">{{ 'nongNghiep.chung.heThong.tieuDe' | translate }}</h3>
        <dl coreDescriptions [columns]="2">
          <div coreDescription [label]="'nongNghiep.chung.heThong.ngayTao' | translate">
            {{ r.createdAt | coreDate: { time: true, timeZone: 'Asia/Ho_Chi_Minh' } }}
          </div>
          <div coreDescription [label]="'nongNghiep.chung.heThong.nguoiTao' | translate">
            {{ r.createdBy | coreText }}
          </div>
          <div coreDescription [label]="'nongNghiep.chung.heThong.ngaySua' | translate">
            {{ r.updatedAt | coreDate: { time: true, timeZone: 'Asia/Ho_Chi_Minh' } }}
          </div>
          <div coreDescription [label]="'nongNghiep.chung.heThong.nguoiSua' | translate">
            {{ r.updatedBy | coreText }}
          </div>
        </dl>
      }
      <ng-container ngProjectAs="[coreDialogFooter]">
        <button coreButton type="button" (click)="closed.emit()">
          {{ 'chung.dong' | translate }}
        </button>
        @if (canEdit()) {
          <button coreButton variant="primary" type="button" (click)="editRequested.emit()">
            {{ 'nongNghiep.chung.hanhDong.suaTuChiTiet' | translate }}
          </button>
        }
      </ng-container>
    </core-dialog>
  `,
  styles: `
    :host {
      display: contents;
    }
    .warehouse-view__title {
      margin: var(--core-space-gap-lg) 0 var(--core-space-gap-md);
      font: var(--core-typography-heading-sm-weight) var(--core-typography-heading-sm-size) /
        var(--core-typography-leading) var(--core-font-family-sans);
      color: var(--core-color-text-strong);
    }
  `,
})
export class WarehouseViewDialogComponent {
  private readonly screen = inject(WAREHOUSE_SCREEN);
  protected readonly produce = this.screen.itemKind === 'produce';
  protected k(path: string): string {
    return `nongNghiep.${this.screen.i18n}.${path}`;
  }

  readonly record = input<Warehouse | null>(null);
  readonly canEdit = input(false);
  readonly closed = output<void>();
  readonly editRequested = output<void>();

  protected readonly typeTag = computed(() =>
    this.record()?.physical === false ? WAREHOUSE_TYPE_TAGS.virtual : WAREHOUSE_TYPE_TAGS.physical,
  );
  protected readonly statusTag = computed(() =>
    this.record()?.isActive === false ? WAREHOUSE_STATUS_TAGS.inactive : WAREHOUSE_STATUS_TAGS.active,
  );
  protected readonly address = computed(() => {
    const a = this.record()?.address;
    return a ? addressText(a) : '';
  });
}
