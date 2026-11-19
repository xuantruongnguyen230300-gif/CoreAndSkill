export {
  CORE_DATE_PICKER_LABELS_VI,
  CORE_DATE_RANGE_PICKER_LABELS_VI,
  CoreDatePicker,
  CoreDateRangePicker,
} from './src/date-picker';
export type { CoreDatePickerLabels } from './src/date-picker';
// Re-exported so a form needs one import for the value type.
export type { CoreDateRange } from '../calendar/public-api';
