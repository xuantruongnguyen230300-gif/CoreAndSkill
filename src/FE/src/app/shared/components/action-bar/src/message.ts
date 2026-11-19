/** Severity of a message, most severe first: error > warning > info > success. */
export type CoreMessageType = 'error' | 'warning' | 'info' | 'success';

/** One message of a form or of the last action. */
export interface CoreMessage {
  id: string;
  type: CoreMessageType;
  /** Short sentence, the same as under the field: "Nhập ngày kết thúc hợp đồng." */
  title: string;
  /** Where, or how to fix it: "Hợp đồng · Ngày kết thúc". */
  description?: string;
  /** The field to fix: an element id, or the element. Without it the message is plain text. */
  target?: string | HTMLElement;
}

/** Types from most to least severe — the order of the groups and of the severity of the message button. */
export const MESSAGE_ORDER: readonly CoreMessageType[] = ['error', 'warning', 'info', 'success'];

/** Icon names of the types (the status icons of alerts and dialogs). */
export const MESSAGE_ICONS = {
  error: 'error',
  warning: 'alert',
  info: 'information',
  success: 'sys-enter-2',
} as const;

export function countByType(messages: readonly CoreMessage[]): Record<CoreMessageType, number> {
  const counts = { error: 0, warning: 0, info: 0, success: 0 };
  for (const m of messages) counts[m.type]++;
  return counts;
}

const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 * Bring the user to the field of a message: find it (id or element), scroll it to the middle of the screen
 * and focus it — or the first control inside it when the element itself is not focusable.
 * Returns false when there is nothing to focus.
 */
export function coreFocusMessageTarget(target: string | HTMLElement | undefined): boolean {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (!el?.isConnected) return false;
  const focusable = el.matches(FOCUSABLE) ? el : el.querySelector<HTMLElement>(FOCUSABLE);
  const goal = focusable ?? el;
  if (!focusable && !goal.hasAttribute('tabindex')) goal.setAttribute('tabindex', '-1');
  goal.scrollIntoView?.({ block: 'center', inline: 'nearest' });
  goal.focus({ preventScroll: true });
  return document.activeElement === goal;
}
