import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import {
  CLASS_FIELD_ID,
  CLASS_SCHEDULE_ID_PREFIX,
  type ClassFormErrors,
  type ScheduleRowErrors,
} from '../models/class-form.model';

type Translate = (key: string, params?: object) => string;

const INFO_FIELDS = ['name', 'subjectId', 'teacherId', 'startDate', 'endDate', 'note'] as const;

/** Khoá nhãn của ô — cùng khoá với nhãn trên form (`trungTam.classes.form.field.*`). */
const FIELD_LABEL: Readonly<Record<(typeof INFO_FIELDS)[number], string>> = {
  name: 'trungTam.classes.form.field.name',
  subjectId: 'trungTam.classes.form.field.subject',
  teacherId: 'trungTam.classes.form.field.teacher',
  startDate: 'trungTam.classes.form.field.startDate',
  endDate: 'trungTam.classes.form.field.endDate',
  note: 'trungTam.classes.form.field.note',
};

const ROW_LABEL: Readonly<Record<keyof ScheduleRowErrors, string>> = {
  dayOfWeek: 'trungTam.classes.form.schedule.day',
  startTime: 'trungTam.classes.form.schedule.startTime',
  endTime: 'trungTam.classes.form.schedule.endTime',
};

/**
 * Tin của nút thông báo ở thanh chân: mỗi ô đang hiện lỗi một tin, `title` đúng câu dưới ô, `description` là "Phần · Ô"
 * (dòng lịch kèm số dòng), `target` là `id` của ô để bấm tin là tới ô. Chỉ lỗi ĐANG HIỆN — cùng quy tắc "khi nào hiện"
 * với câu dưới ô.
 */
export function buildClassFormMessages(errors: ClassFormErrors, t: Translate): CoreMessage[] {
  const messages: CoreMessage[] = [];
  const sectionInfo = t('trungTam.classes.form.section.info');
  for (const field of INFO_FIELDS) {
    const text = errors[field];
    if (text !== null) {
      messages.push({
        id: `class-form-${field}`,
        type: 'error',
        title: text,
        description: `${sectionInfo} · ${t(FIELD_LABEL[field])}`,
        target: CLASS_FIELD_ID[field],
      });
    }
  }
  const sectionSchedule = t('trungTam.classes.form.section.schedule');
  errors.schedules.forEach((row, index) => {
    for (const field of ['dayOfWeek', 'startTime', 'endTime'] as const) {
      const text = row[field];
      if (text === null) continue;
      const rowLabel = t('trungTam.classes.form.schedule.rowLabel', { n: index + 1 });
      messages.push({
        id: `${CLASS_SCHEDULE_ID_PREFIX}-${index}-${field}`,
        type: 'error',
        title: text,
        description: `${sectionSchedule} · ${rowLabel} · ${t(ROW_LABEL[field])}`,
        target: `${CLASS_SCHEDULE_ID_PREFIX}-${index}-${field}`,
      });
    }
  });
  if (errors.initialFee !== null) {
    messages.push({
      id: 'class-form-initialFee',
      type: 'error',
      title: errors.initialFee,
      description: `${t('trungTam.classes.form.section.fee')} · ${t('trungTam.classes.form.field.initialFee')}`,
      target: CLASS_FIELD_ID.initialFee,
    });
  }
  return messages;
}
