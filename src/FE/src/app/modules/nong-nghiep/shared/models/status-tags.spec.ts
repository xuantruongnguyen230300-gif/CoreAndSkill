import {
  FORECAST_STATUS_TAGS,
  PROCESS_STATUS_TAGS,
  PROCESS_UNPUBLISHED_TAG,
  REGULATION_STATUS_TAGS,
  REQUISITION_STATUS_TAGS,
  SEASON_STATUS_TAGS,
  TASK_STATUS_TAGS,
} from './status-tags';

describe('status-tags — tông nhãn trạng thái Pha 2 (spec màn 52, C3)', () => {
  it('quy trình: Bản nháp info · Hoạt động success · Dừng hoạt động none; nhãn riêng Chưa xuất bản là warning', () => {
    expect(PROCESS_STATUS_TAGS.draft.tone).toBe('info');
    expect(PROCESS_STATUS_TAGS.active.tone).toBe('success');
    expect(PROCESS_STATUS_TAGS.stopped.tone).toBe('none');
    expect(PROCESS_UNPUBLISHED_TAG.tone).toBe('warning');
  });

  it('quy định xử lý: Hoạt động success · Ngừng hoạt động none; luôn có nhãn chữ', () => {
    expect(REGULATION_STATUS_TAGS.active.tone).toBe('success');
    expect(REGULATION_STATUS_TAGS.inactive.tone).toBe('none');
    for (const t of [
      ...Object.values(PROCESS_STATUS_TAGS),
      ...Object.values(REGULATION_STATUS_TAGS),
    ]) {
      expect(t.labelKey).toMatch(/^nongNghiep\./);
    }
  });

  it('mùa vụ: Khởi tạo info · Trong mùa vụ success · Hoàn thành none · Đã huỷ danger, luôn có nhãn chữ', () => {
    expect(SEASON_STATUS_TAGS.created.tone).toBe('info');
    expect(SEASON_STATUS_TAGS.running.tone).toBe('success');
    expect(SEASON_STATUS_TAGS.completed.tone).toBe('none');
    expect(SEASON_STATUS_TAGS.cancelled.tone).toBe('danger');
    for (const t of Object.values(SEASON_STATUS_TAGS)) {
      expect(t.labelKey).toMatch(/^nongNghiep\.seasons\.status\./);
    }
  });
});

describe('status-tags — công việc, yêu cầu cấp phát, kỳ dự báo (spec màn 52, C3)', () => {
  it('công việc: Chưa thực hiện none · Chờ duyệt (cả phát sinh) info · Làm lại warning · Quá hạn danger · Hoàn thành success', () => {
    expect(TASK_STATUS_TAGS.todo.tone).toBe('none');
    expect(TASK_STATUS_TAGS.pending.tone).toBe('info');
    expect(TASK_STATUS_TAGS.pendingExtra.tone).toBe('info');
    expect(TASK_STATUS_TAGS.rework.tone).toBe('warning');
    expect(TASK_STATUS_TAGS.overdue.tone).toBe('danger');
    expect(TASK_STATUS_TAGS.done.tone).toBe('success');
    for (const t of Object.values(TASK_STATUS_TAGS)) {
      expect(t.labelKey).toMatch(/^nongNghiep\.tasks\.status\./);
    }
  });

  it('yêu cầu cấp phát: Không yêu cầu none · Chờ phê duyệt info · Đã phê duyệt success · Từ chối danger', () => {
    expect(REQUISITION_STATUS_TAGS.none.tone).toBe('none');
    expect(REQUISITION_STATUS_TAGS.pending.tone).toBe('info');
    expect(REQUISITION_STATUS_TAGS.approved.tone).toBe('success');
    expect(REQUISITION_STATUS_TAGS.rejected.tone).toBe('danger');
  });

  it('kỳ dự báo: Chưa diễn ra info · Đang diễn ra success · Đã đóng none', () => {
    expect(FORECAST_STATUS_TAGS.upcoming.tone).toBe('info');
    expect(FORECAST_STATUS_TAGS.running.tone).toBe('success');
    expect(FORECAST_STATUS_TAGS.closed.tone).toBe('none');
  });
});
