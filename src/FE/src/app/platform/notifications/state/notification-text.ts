import type { TranslateService } from '@ngx-translate/core';

import { TIEN_TO_THAO_TAC, nhanHoacMa } from '../../quan-tri/nhat-ky-hoat-dong/models/nhan-nhat-ky';
import type { Notification } from '../models/notification.model';

/** Một thông báo cùng câu đã dựng — đầu vào của `app-notification-row`. */
export interface NotificationView {
  readonly item: Notification;
  readonly title: string;
  readonly content: string;
}

/** Tham số mang MÃ loại việc nền (`core.user.export`) — mã thao tác nhật ký, không phải câu. */
const JOB_TYPE_PARAM = 'JobType';

/**
 * Dựng câu của một thông báo từ MÃ và THAM SỐ bằng bảng dịch, đúng khuôn khoá lỗi (Design/Screens/78, mục *Dựng câu*):
 * `khuThongBao.mau.<mã>.tieuDe` và `.noiDung`. `<mã>` giữ nguyên dấu chấm và dấu gạch ngang làm các cấp lồng của JSON.
 * Mã chưa có khoá (module cũ/mới hơn FE, hay mã lạ) thì dùng câu chung `khuThongBao.mau.khongRo.*` — không lộ mã thô,
 * không vỡ. Không câu ghép sẵn nào từ máy chủ; nội dung do người dùng soạn đi qua THAM SỐ nên không qua bảng dịch.
 *
 * Tham số `JobType` là mã thao tác nhật ký nên dịch qua nhánh nhãn thao tác của Nhật ký hoạt động (luật F86); mã chưa
 * có nhãn thì nội dung lấy câu không tên `.noiDungKhongTen` — không bao giờ ghép mã thô vào câu.
 */
export function buildNotificationView(
  translate: TranslateService,
  item: Notification,
): NotificationView {
  const base = `khuThongBao.mau.${item.code}`;
  const { params, contentKey } = resolveJobType(translate, item.params, `${base}.noiDung`);
  const title = translate.instant(`${base}.tieuDe`, params);
  const content = translate.instant(contentKey, params);
  if (title === `${base}.tieuDe` || content === contentKey) {
    return {
      item,
      title: translate.instant('khuThongBao.mau.khongRo.tieuDe'),
      content: translate.instant('khuThongBao.mau.khongRo.noiDung'),
    };
  }
  return { item, title, content };
}

function resolveJobType(
  translate: TranslateService,
  params: Readonly<Record<string, string>>,
  contentKey: string,
): { params: Readonly<Record<string, string>>; contentKey: string } {
  const jobType = params[JOB_TYPE_PARAM];
  if (jobType === undefined) return { params, contentKey };
  const label = jobType === '' ? '' : nhanHoacMa(translate, TIEN_TO_THAO_TAC, jobType);
  if (label === '' || label === jobType) return { params, contentKey: `${contentKey}KhongTen` };
  return { params: { ...params, [JOB_TYPE_PARAM]: label }, contentKey };
}
