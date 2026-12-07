import type {
  ClassOptionDto,
  MonthlyResultDto,
  PaymentDto,
  PaymentRecordedDto,
  ReceivableDto,
  ReceivableTotalsDto,
  StudentOptionDto,
} from '../models/receivable.dto';
import type {
  ClassOption,
  MonthlyResult,
  Payment,
  PaymentRecorded,
  Receivable,
  ReceivableTotals,
  StudentOption,
} from '../models/receivable.model';

/** Tên trường theo code BE — không đổi tên ở đây (fe-api-client.md §4.2); `enrollmentId`, `createdAt` màn không dùng nên bỏ. */
export function mapReceivable(dto: ReceivableDto): Receivable {
  return {
    id: dto.id,
    studentId: dto.studentId,
    studentName: dto.studentName,
    classId: dto.classId,
    className: dto.className,
    billingMonth: dto.billingMonth,
    amount: dto.amount,
    paid: dto.paid,
    remaining: dto.remaining,
    status: dto.status,
    referenceCode: dto.referenceCode,
    paymentCount: dto.paymentCount,
    note: dto.note,
    version: dto.version,
  };
}

export function mapTotals(dto: ReceivableTotalsDto): ReceivableTotals {
  return { amount: dto.amount, paid: dto.paid, remaining: dto.remaining };
}

/** `paidAt` (UTC) bỏ: màn hiện `paidDate`, ngày thu theo giờ trung tâm. */
export function mapPayment(dto: PaymentDto): Payment {
  return {
    id: dto.id,
    amount: dto.amount,
    paidDate: dto.paidDate,
    source: dto.source,
    externalTxnId: dto.externalTxnId,
    note: dto.note,
    recordedBy: dto.recordedBy,
  };
}

export function mapPaymentRecorded(dto: PaymentRecordedDto): PaymentRecorded {
  return { status: dto.status, paid: dto.paid, remaining: dto.remaining };
}

export function mapMonthlyResult(dto: MonthlyResultDto): MonthlyResult {
  return {
    month: dto.month,
    createdCount: dto.createdCount,
    existingCount: dto.existingCount,
    skippedClasses: dto.skippedClasses.map((c) => ({ classId: c.classId, className: c.className })),
  };
}

export function mapClassOption(dto: ClassOptionDto): ClassOption {
  return { id: dto.id, name: dto.name, subjectName: dto.subjectName };
}

export function mapStudentOption(dto: StudentOptionDto): StudentOption {
  return {
    id: dto.id,
    fullName: dto.fullName,
    birthDate: dto.birthDate,
    schoolClass: dto.schoolClass,
  };
}
