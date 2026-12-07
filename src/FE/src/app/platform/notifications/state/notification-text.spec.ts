import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import type { Notification } from '../models/notification.model';
import { buildNotificationView } from './notification-text';

const thongBao = (code: string, params: Record<string, string> = {}): Notification => ({
  id: 'n1',
  code,
  params,
  createdAt: '2026-11-28T03:00:00Z',
  read: false,
});

describe('buildNotificationView', () => {
  let translate: TranslateService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({ lang: 'vi', fallbackLang: 'vi' }),
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation('vi', {
      khuThongBao: {
        mau: {
          khongRo: { tieuDe: 'Thông báo mới', noiDung: 'Bạn có một thông báo mới.' },
          core: {
            user: {
              locked: { tieuDe: 'Tài khoản {{UserName}} bị khoá', noiDung: 'Lý do: {{Reason}}.' },
            },
            chiTieuDe: { tieuDe: 'Chỉ có tiêu đề' },
            chiNoiDung: { noiDung: 'Chỉ có nội dung' },
            job: {
              succeeded: {
                tieuDe: 'Việc nền đã hoàn thành',
                noiDung: 'Việc {{JobType}} đã chạy xong.',
                noiDungKhongTen: 'Việc nền đã chạy xong.',
              },
            },
          },
        },
      },
      nhatKy: {
        thaoTac: { core: { user: { export: 'Xuất danh sách người dùng' } } },
      },
    });
    await firstValueFrom(translate.use('vi'));
  });

  it('mã có khoá → dựng tiêu đề và nội dung từ bảng dịch, nội suy params', () => {
    const item = thongBao('core.user.locked', { UserName: 'an.nguyen', Reason: 'sai mật khẩu' });
    const view = buildNotificationView(translate, item);
    expect(view.item).toBe(item);
    expect(view.title).toBe('Tài khoản an.nguyen bị khoá');
    expect(view.content).toBe('Lý do: sai mật khẩu.');
  });

  it('thiếu khoá tiêu đề → cả hai thành câu chung, không lộ mã thô', () => {
    const view = buildNotificationView(translate, thongBao('core.chiNoiDung'));
    expect(view.title).toBe('Thông báo mới');
    expect(view.content).toBe('Bạn có một thông báo mới.');
  });

  it('thiếu khoá nội dung → cả hai thành câu chung, không lộ mã thô', () => {
    const view = buildNotificationView(translate, thongBao('core.chiTieuDe'));
    expect(view.title).toBe('Thông báo mới');
    expect(view.content).toBe('Bạn có một thông báo mới.');
  });

  it('JobType có nhãn thao tác → câu mang tên việc đã dịch, không mã thô', () => {
    const view = buildNotificationView(
      translate,
      thongBao('core.job.succeeded', { JobType: 'core.user.export' }),
    );
    expect(view.title).toBe('Việc nền đã hoàn thành');
    expect(view.content).toBe('Việc Xuất danh sách người dùng đã chạy xong.');
  });

  it('JobType chưa có nhãn → câu không tên, không lộ mã thô', () => {
    const view = buildNotificationView(
      translate,
      thongBao('core.job.succeeded', { JobType: 'vi-du.mau.import' }),
    );
    expect(view.title).toBe('Việc nền đã hoàn thành');
    expect(view.content).toBe('Việc nền đã chạy xong.');
    expect(view.content).not.toContain('vi-du.');
  });
});
