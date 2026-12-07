// Bộ đếm khung rơi ở LUỒNG KẾT HỢP (compositor) từ vết Chrome — dùng chung cho phép đo kính (`the.do-kinh.ts`, ADR-0171
// quyết định 4) và phép đo chuyển động (`chuyen-dong.do-kinh.ts`, ADR-0173 quyết định 9). Tách khỏi tệp đo kính để tệp đo kia
// import được mà không kéo theo các `test()` của tệp đo kính (Playwright đăng ký test của tệp bị import). Chuyển nguyên văn,
// không đổi hành vi: số nền của phép đo kính đo bằng đúng hàm này.
//
// Cách đọc (người dùng chốt, ADR-0171 quyết định 4): khung rơi = `STATE_DROPPED` + trạng thái lạ; `STATE_PRESENTED_PARTIAL`
// chỉ tham khảo.

const KHUNG_60HZ_MS = 1000 / 60;
/** Cửa sổ mặc định khi vết thiếu hai dấu mark: 3 giây — cùng cửa sổ đo cuộn của ADR-0146 quyết định 4. */
const CUA_SO_MAC_DINH_MS = 3000;

export const lamTron = (x: number): number => Math.round(x * 10) / 10;

/** Phần của một sự kiện vết Chrome mà bộ đếm đọc. */
export interface SuKienVet {
  readonly name?: string;
  readonly ph?: string;
  readonly ts?: number;
  readonly args?: { readonly frame_reporter?: { readonly state?: string } };
}

export interface ThongKeKetHop {
  /** `PipelineReporter` trong cửa sổ đo, theo `frame_reporter.state`. */
  readonly theoTrangThai: Record<string, number>;
  /** Khung có cập nhật = mọi trạng thái trừ `STATE_NO_UPDATE_DESIRED`. */
  readonly tongKhung: number;
  /** `STATE_DROPPED` và trạng thái lạ (không ALL, PARTIAL, NO_UPDATE_DESIRED). */
  readonly khungRoiTheoTrangThai: number;
  readonly khungMotPhan: number;
  /** Số khung 60 Hz của cửa sổ trừ mọi `PipelineReporter` đếm được — THAM KHẢO, không vào số quyết. */
  readonly khungThieuSoVoiNhip: number;
  /** Số quyết: `khungRoiTheoTrangThai`. */
  readonly khungRoi: number;
  /** Như `khungRoi` nhưng tính cả `STATE_PRESENTED_PARTIAL`. */
  readonly khungRoiNghiemNgat: number;
  readonly khungDuKien: number;
  readonly cuaSoMs: number;
  readonly timThayCuaSo: boolean;
}

/**
 * Phân tích vết Chrome: đếm `PipelineReporter` (một sự kiện mỗi khung của luồng kết hợp) nằm giữa hai dấu mark.
 *   - `STATE_NO_UPDATE_DESIRED` là khung KHÔNG có gì cần vẽ (bánh xe chưa tới) — không phải khung rơi.
 *   - Khung rơi ở luồng kết hợp (số quyết) = `STATE_DROPPED` + trạng thái lạ.
 *   - `STATE_PRESENTED_PARTIAL` (luồng kết hợp đã trình, thiếu cập nhật của luồng chính) KHÔNG tính vào số quyết; có số
 *     nghiêm ngặt tính thêm nó, ghi cạnh để người đọc thấy khi hai cách đọc cho hai kết luận.
 *   - `khungThieuSoVoiNhip` (số khung 60 Hz của cửa sổ trừ mọi `PipelineReporter`) chỉ THAM KHẢO: đo thử cho thấy nó có
 *     nền 2–4 khung ngay cả ở nền đặc, vì hai mép cửa sổ lệch và khung không có gì vẽ không sinh `PipelineReporter` —
 *     không phải khung rơi. Luồng chính không kịp nhịp thì số rAF bắt, không cần số này.
 */
export function demKhungKetHop(vet: unknown): ThongKeKetHop {
  const ds: SuKienVet[] = Array.isArray(vet)
    ? (vet as SuKienVet[])
    : ((vet as { traceEvents?: SuKienVet[] }).traceEvents ?? []);
  const bd = ds.filter((e) => e.name === 'kinh-bat-dau').map((e) => Number(e.ts));
  const kt = ds.filter((e) => e.name === 'kinh-ket-thuc').map((e) => Number(e.ts));
  const tu = bd.length > 0 ? Math.min(...bd) : Number.NEGATIVE_INFINITY;
  const den = kt.length > 0 ? Math.max(...kt) : Number.POSITIVE_INFINITY;
  const theoTrangThai: Record<string, number> = {};
  for (const e of ds) {
    if (e.name !== 'PipelineReporter' || e.ph !== 'b') continue;
    const ts = Number(e.ts);
    if (ts < tu || ts > den) continue;
    const trangThai = e.args?.frame_reporter?.state ?? '?';
    theoTrangThai[trangThai] = (theoTrangThai[trangThai] ?? 0) + 1;
  }
  const dem = (t: string): number => theoTrangThai[t] ?? 0;
  const tatCa = Object.values(theoTrangThai).reduce((a, b) => a + b, 0);
  const tongKhung = tatCa - dem('STATE_NO_UPDATE_DESIRED');
  const motPhan = dem('STATE_PRESENTED_PARTIAL');
  const roiTrangThai = tongKhung - dem('STATE_PRESENTED_ALL') - motPhan;
  const cuaSoMs = Number.isFinite(den - tu) ? (den - tu) / 1000 : CUA_SO_MAC_DINH_MS;
  const khungDuKien = Math.round(cuaSoMs / KHUNG_60HZ_MS);
  const khungThieu = Math.max(0, khungDuKien - tatCa);
  const khungRoi = roiTrangThai;
  const khungRoiNghiemNgat = roiTrangThai + motPhan;
  return {
    theoTrangThai,
    tongKhung,
    khungRoiTheoTrangThai: roiTrangThai,
    khungMotPhan: motPhan,
    khungThieuSoVoiNhip: khungThieu,
    khungRoi,
    khungRoiNghiemNgat,
    khungDuKien,
    cuaSoMs: lamTron(cuaSoMs),
    timThayCuaSo: bd.length > 0 && kt.length > 0,
  };
}
