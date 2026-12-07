import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import type { ResolveFn } from '@angular/router';
import { catchError, firstValueFrom, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { HouseholdScope } from '../models/household-scope.model';
import { HouseholdScopeService } from '../services/household-scope.service';
import { LookupOptionsService } from '../services/lookup-options.service';

export type HouseholdScopeStatus = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Phạm vi nông hộ của phiên (card `me-household.md`; ADR-0179 quyết định 6): gọi MỘT lần khi vào tuyến của module, giữ
 * trong phiên. `scope` là `null` khi tài khoản không liên kết nông hộ (không giới hạn) HOẶC khi chưa biết; muốn phân biệt
 * thì đọc `status` — `error` nghĩa là chưa biết, giao diện coi như không giới hạn còn máy chủ vẫn quyết dữ liệu thấy
 * được. Đổi người dùng (đăng xuất rồi đăng nhập tài khoản khác) thì `ensureLoaded()` tải lại cho người mới.
 */
@Injectable({ providedIn: 'root' })
export class HouseholdScopeStore {
  private readonly service = inject(HouseholdScopeService);
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);

  private readonly _scope = signal<HouseholdScope | null>(null);
  readonly scope = this._scope.asReadonly();
  private readonly _status = signal<HouseholdScopeStatus>('idle');
  readonly status = this._status.asReadonly();
  /** Phiên bị giới hạn theo một hộ: ẩn ô chọn nông hộ, lọc theo nhóm; điền sẵn hộ vào form. */
  readonly scoped = computed(() => this._scope() !== null);
  private readonly _householdActive = signal(true);
  /**
   * Hồ sơ nông hộ của phiên còn *Hoạt động* (mặc định `true`, kể cả khi chưa biết). Hộ *Ngừng hoạt động* chưa tạo được chứng từ
   * mới: màn công việc, nhật ký ẩn nút Thêm (spec màn 60). Card `me-household.md` chưa trả cờ này nên đọc từ danh sách nông hộ
   * (một dòng — của chính hộ) sau khi biết phạm vi.
   */
  readonly householdActive = this._householdActive.asReadonly();

  private loadedFor: string | null = null;
  private inflight: Promise<void> | null = null;

  /** Tải nếu chưa có cho người dùng hiện tại; gọi lại khi đang tải trả cùng một lượt. Không bao giờ từ chối. */
  ensureLoaded(): Promise<void> {
    const userId = this.auth.nguoiDung()?.id ?? null;
    if (userId === null) {
      this.reset();
      return Promise.resolve();
    }
    if (this.loadedFor === userId && this.inflight) return this.inflight;
    if (this.loadedFor === userId && this._status() === 'ready') return Promise.resolve();
    this.loadedFor = userId;
    this._status.set('loading');
    this.inflight = firstValueFrom(this.service.get())
      .then((scope) => {
        if (this.loadedFor !== userId) return;
        this._scope.set(scope);
        this._status.set('ready');
        this.loadActive(scope?.householdId ?? null);
      })
      .catch(() => {
        if (this.loadedFor !== userId) return;
        this._scope.set(null);
        this._status.set('error');
      })
      .finally(() => {
        this.inflight = null;
      });
    return this.inflight;
  }

  /** Việc phụ, không bao giờ làm hỏng phạm vi: lỗi thì giữ mặc định `true` và để máy chủ quyết. */
  private loadActive(householdId: string | null): void {
    this._householdActive.set(true);
    if (householdId === null) return;
    try {
      this.injector
        .get(LookupOptionsService)
        .items('households')
        .pipe(catchError(() => of(null)))
        .subscribe((items) => {
          const own = items?.find((h) => h.id === householdId);
          if (own !== undefined) this._householdActive.set(own.active);
        });
    } catch {
      // Không dựng được nguồn đọc: giữ mặc định.
    }
  }

  reset(): void {
    this._householdActive.set(true);
    this.loadedFor = null;
    this.inflight = null;
    this._scope.set(null);
    this._status.set('idle');
  }
}

/**
 * Bộ phân giải gắn vào tuyến gốc của module (`nong-nghiep.routes.ts`): chờ phạm vi nông hộ rồi vào màn, và không chặn khi lỗi.
 * Màn Nông hộ đọc `HouseholdScopeStore.scope` để chuyển hướng tới hồ sơ của tôi; các màn có chủ thể nông hộ đọc `scoped` để ẩn
 * thao tác ngoài phạm vi và hiện chip chỉ đọc.
 */
export const householdScopeResolver: ResolveFn<void> = () =>
  inject(HouseholdScopeStore).ensureLoaded();
