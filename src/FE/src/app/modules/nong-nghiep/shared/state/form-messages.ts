import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';

/** Một ô có thể đang lỗi: nhãn, phần chứa nó và `id` của ô để bấm tin là tới ô. */
export interface FormMessageSpec {
  readonly id: string;
  readonly sectionKey: string;
  readonly labelKey: string;
  /** `id` của ô trong DOM; vắng thì tin chỉ là chữ. */
  readonly target?: string;
  /** Câu dưới ô — `null` là ô không lỗi. */
  readonly text: string | null;
}

/**
 * Tin của nút thông báo ở thanh chân của form: mỗi ô đang hiện lỗi một tin, `title` đúng câu dưới ô, `description` là
 * "Phần · Ô". Chỉ lỗi ĐANG HIỆN — cùng quy tắc "khi nào hiện" với câu dưới ô (`fieldErrorText`).
 */
export function buildFormMessages(
  specs: readonly FormMessageSpec[],
  t: (key: string) => string,
): CoreMessage[] {
  return specs
    .filter((s) => s.text !== null)
    .map((s): CoreMessage => ({
      id: s.id,
      type: 'error',
      title: s.text ?? '',
      description: `${t(s.sectionKey)} · ${t(s.labelKey)}`,
      ...(s.target === undefined ? {} : { target: s.target }),
    }));
}
