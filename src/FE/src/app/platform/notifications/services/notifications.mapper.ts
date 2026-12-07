import type { NotificationDto } from '../models/notification.dto';
import type { Notification } from '../models/notification.model';

export function mapNotification(dto: NotificationDto): Notification {
  return {
    id: dto.id,
    code: dto.code,
    params: dto.params ?? {},
    createdAt: dto.createdAt,
    read: dto.readAt !== null,
  };
}
