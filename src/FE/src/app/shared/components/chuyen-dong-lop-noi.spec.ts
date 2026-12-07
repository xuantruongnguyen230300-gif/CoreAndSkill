import type { ConnectedPosition } from '@angular/cdk/overlay';
import { Injector, provideZonelessChangeDetection } from '@angular/core';
import type { Mock } from 'vitest';
import { TestBed } from '@angular/core/testing';

import {
  ChieuRaHopThoai,
  DANG_RA,
  DAU_MO_SAN,
  type HopThoaiCdk,
  PHIA_DUOI,
  PHIA_TREN,
  VungMoRong,
  chieuRaLopNoi,
  giuKheCach,
  goBanDangRa,
  themPhia,
} from './chuyen-dong-lop-noi';
import { choChuyenDongXong } from './chuyen-dong.testing';

/**
 * Spec của điểm chặn chiều ra dùng chung (ADR-0173 quyết định 4). Hoạt cảnh là CSS thật của Chromium: mỗi ca nạp một
 * stylesheet thử với keyframe tên kết thúc `-ra` — đúng hậu tố mà `laChieuRa` nhận — nên hàm đọc `getAnimations()` thật,
 * không giả. Mỗi ca "có chiều ra" đi cùng ca đối chứng khác đúng một điều kiện (T12 ở `docs/RULES-CHUNG.md`): không CSS,
 * hoạt cảnh vô hạn, tên không kết thúc `-ra` — để ca xanh không xanh vì "không kiểm gì".
 */

const STYLE_THU = `
  @keyframes thu-ra { to { opacity: 0; } }
  @keyframes thu-vao { from { opacity: 0; } }
  @keyframes thu-dai-ra { to { opacity: 0; } }
  .thu[data-ra] { animation: thu-ra 60ms both; }
  .thu-co-con[data-ra] .con { animation: thu-ra 60ms both; }
  .thu-vo-han[data-ra] { animation: thu-ra 60ms infinite; }
  .thu-ten-khac[data-ra] { animation: thu-vao 60ms both; }
  .thu-dai[data-ra] { animation: thu-dai-ra 20s both; }
`;

let styleEl: HTMLStyleElement;
let goc: HTMLElement;

beforeEach(() => {
  styleEl = document.createElement('style');
  styleEl.textContent = STYLE_THU;
  document.head.appendChild(styleEl);
  goc = document.createElement('div');
  document.body.appendChild(goc);
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
});

afterEach(() => {
  styleEl.remove();
  goc.remove();
});

function tao(lop: string, html = ''): HTMLElement {
  const el = document.createElement('div');
  el.className = lop;
  el.innerHTML = html;
  goc.appendChild(el);
  return el;
}

const nghi = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('themPhia', () => {
  const vt = (overlayY: 'top' | 'bottom' | 'center', panelClass?: string | string[]) =>
    ({
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY,
      ...(panelClass === undefined ? {} : { panelClass }),
    }) as ConnectedPosition;

  it('overlayY "top" (panel nằm DƯỚI phần tử gọi) gắn lớp phía dưới', () => {
    expect(themPhia([vt('top')])[0].panelClass).toEqual([PHIA_DUOI]);
  });

  it('overlayY "bottom" (panel nằm TRÊN phần tử gọi) gắn lớp phía trên — khác lớp phía dưới', () => {
    expect(themPhia([vt('bottom')])[0].panelClass).toEqual([PHIA_TREN]);
    expect(PHIA_TREN).not.toBe(PHIA_DUOI);
  });

  it('overlayY "center" không có phía: giữ nguyên vị trí, không thêm lớp', () => {
    const goc1 = vt('center');
    expect(themPhia([goc1])[0]).toBe(goc1);
  });

  it('giữ panelClass đã có, dạng chuỗi hay mảng, và thêm lớp phía vào sau', () => {
    expect(themPhia([vt('top', 'a')])[0].panelClass).toEqual(['a', PHIA_DUOI]);
    expect(themPhia([vt('bottom', ['a', 'b'])])[0].panelClass).toEqual(['a', 'b', PHIA_TREN]);
  });

  it('không sửa vị trí đầu vào (trả bản mới)', () => {
    const vao = vt('top', 'a');
    themPhia([vao]);
    expect(vao.panelClass).toBe('a');
  });

  it('mỗi vị trí nhận lớp theo phía của chính nó (vị trí lật có lớp ngược)', () => {
    const [duoi, tren] = themPhia([vt('top'), vt('bottom')]);
    expect(duoi.panelClass).toEqual([PHIA_DUOI]);
    expect(tren.panelClass).toEqual([PHIA_TREN]);
  });
});

describe('giuKheCach', () => {
  it('chép lề tính ra của panel vào style nội tuyến — lề viết theo lớp phía biến mất lúc CDK detach() mà khe vẫn giữ', () => {
    const panel = tao('thu');
    panel.style.margin = '8px 4px 6px 2px';
    giuKheCach(panel);
    expect(panel.style.marginBlock).toBe('8px 6px');
    expect(panel.style.marginInline).toBe('2px 4px');
  });

  it('đọc lề từ luật CSS (không chỉ style nội tuyến) và ghi cố định', () => {
    const panel = tao('thu');
    const kieu = document.createElement('style');
    kieu.textContent = '.khe-thu { margin-block-start: 12px; margin-block-end: 3px; }';
    document.head.appendChild(kieu);
    panel.classList.add('khe-thu');
    giuKheCach(panel);
    kieu.remove();
    expect(panel.style.marginBlock).toBe('12px 3px');
  });

  it('panel null hay undefined: không làm gì, không ném', () => {
    expect(() => giuKheCach(null)).not.toThrow();
    expect(() => giuKheCach(undefined)).not.toThrow();
  });
});

describe('chieuRaLopNoi', () => {
  function su(el: HTMLElement) {
    const xong = vi.fn();
    return { event: { target: el, animationComplete: xong }, xong };
  }

  it('gắn inert và data-ra NGAY, báo xong sau khi hoạt cảnh chiều ra kết thúc, rồi gỡ phần tử', async () => {
    const el = tao('thu');
    const { event, xong } = su(el);

    chieuRaLopNoi(event);

    expect(el.hasAttribute('inert')).toBe(true);
    expect(el.hasAttribute(DANG_RA)).toBe(true);
    expect(xong).not.toHaveBeenCalled();
    expect(el.isConnected).toBe(true);
    await choChuyenDongXong();
    expect(xong).toHaveBeenCalledTimes(1);
    expect(el.isConnected).toBe(false);
  });

  it('đối chứng: không CSS chiều ra nào (không hoạt cảnh) thì báo xong ngay trong cùng lời gọi', () => {
    const el = tao('khong-co-css');
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    expect(xong).toHaveBeenCalledTimes(1);
    expect(el.isConnected).toBe(false);
    expect(el.hasAttribute('inert')).toBe(true);
  });

  it('đối chứng: hoạt cảnh lặp vô hạn tên -ra (chỉ báo bận) không tính là chiều ra — báo xong ngay', () => {
    const el = tao('thu-vo-han');
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('đối chứng: hoạt cảnh có tên KHÔNG kết thúc -ra (keyframe vào) không giữ phần tử — báo xong ngay', () => {
    const el = tao('thu-ten-khac');
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('hoạt cảnh chiều ra nằm ở phần tử CON (phần tử chủ display: contents) vẫn được giữ chờ', async () => {
    const el = tao('thu-co-con', '<span class="con">x</span>');
    el.style.display = 'contents';
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    expect(xong).not.toHaveBeenCalled();
    await choChuyenDongXong();
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('animationend của phần tử con không lọt tới bộ nghe của Angular trên phần tử chủ (chặn ở pha bắt)', () => {
    const el = tao('thu-dai', '<span class="con">x</span>');
    const { event } = su(el);
    const tuAngular = vi.fn();
    el.addEventListener('animationend', tuAngular);
    chieuRaLopNoi(event);

    el.querySelector('.con')!.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(tuAngular, 'sự kiện của con bị chặn').not.toHaveBeenCalled();
    el.dispatchEvent(new Event('animationend'));
    expect(tuAngular, 'sự kiện của chính phần tử vẫn tới').toHaveBeenCalledTimes(1);
    goBanDangRa(goc);
  });

  it('báo xong đúng MỘT lần dù bị gỡ sớm rồi hoạt cảnh mới kết thúc (hoanTat idempotent)', async () => {
    const el = tao('thu');
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    goBanDangRa(goc);
    expect(xong).toHaveBeenCalledTimes(1);
    await choChuyenDongXong();
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('dự phòng: hoạt cảnh không bao giờ xong (tab ẩn) thì sau 1000 ms vẫn báo xong', async () => {
    const el = tao('thu-dai');
    const { event, xong } = su(el);
    chieuRaLopNoi(event);
    await nghi(900);
    expect(xong).not.toHaveBeenCalled();
    await nghi(250);
    expect(xong).toHaveBeenCalledTimes(1);
    expect(el.isConnected).toBe(false);
  });
});

describe('goBanDangRa', () => {
  it('gọi hàm đóng của phần tử đang ra: Angular được báo xong và phần tử gỡ NGAY, không đợi hết hoạt cảnh', () => {
    const el = tao('thu-dai');
    const xong = vi.fn();
    chieuRaLopNoi({ target: el, animationComplete: xong });
    expect(el.isConnected).toBe(true);

    goBanDangRa(goc);

    expect(xong).toHaveBeenCalledTimes(1);
    expect(el.isConnected).toBe(false);
  });

  it('phần tử mang data-ra nhưng không đăng ký (không qua chieuRaLopNoi) bị gỡ thẳng', () => {
    const el = tao('thu');
    el.setAttribute(DANG_RA, '');
    goBanDangRa(goc);
    expect(el.isConnected).toBe(false);
  });

  it('đối chứng: phần tử không mang data-ra (bản đang mở) còn nguyên', () => {
    const dangMo = tao('thu');
    const dangRa = tao('thu-dai');
    chieuRaLopNoi({ target: dangRa, animationComplete: () => undefined });

    goBanDangRa(goc);

    expect(dangMo.isConnected).toBe(true);
    expect(dangRa.isConnected).toBe(false);
  });

  it('vùng null hay undefined: không làm gì, không ném', () => {
    expect(() => goBanDangRa(null)).not.toThrow();
    expect(() => goBanDangRa(undefined)).not.toThrow();
  });
});

describe('ChieuRaHopThoai', () => {
  let pane: HTMLElement;
  let nen: HTMLElement;
  let opener: HTMLButtonElement;
  let dongThat: Mock<(ketQua?: unknown) => void>;
  let hoiDongLai: boolean;
  let vongDong: unknown[];

  /** Hộp CDK giả: `close` chạy lại câu hỏi đóng như CDK Dialog (`closePredicate`) rồi ghi nhận đã đóng thật hay chưa. */
  function taoRef(chieuRa: ChieuRaHopThoai, hoi?: (k: unknown) => boolean) {
    const boc = chieuRa.boc(hoi);
    // Bắt giá trị của CA NÀY: khi ca kết thúc, `goc.remove()` huỷ hoạt cảnh còn dở, `finished` settle và `ChieuRaHopThoai` của ca
    // đó vẫn gọi `ref.close` sau — nếu đọc biến ngoài thì lời gọi muộn đó cộng vào mock của ca kế tiếp (thứ tự ngẫu nhiên).
    const dongThatCuaCa = dongThat;
    const vongDongCuaCa = vongDong;
    const ref: HopThoaiCdk = {
      overlayRef: {
        overlayElement: pane,
        backdropElement: nen,
      } as unknown as HopThoaiCdk['overlayRef'],
      close: (ketQua?: unknown) => {
        vongDongCuaCa.push(ketQua);
        const dongDuoc = boc(ketQua);
        if (dongThatCuaCa === dongThat) hoiDongLai = dongDuoc;
        if (dongDuoc) dongThatCuaCa(ketQua);
      },
    };
    chieuRa.gan(ref);
    return { ref, boc };
  }

  beforeEach(() => {
    pane = tao('thu', '<div class="cdk-dialog-container"><input class="trong" /></div>');
    nen = tao('thu');
    opener = document.createElement('button');
    goc.appendChild(opener);
    dongThat = vi.fn<(ketQua?: unknown) => void>();
    hoiDongLai = false;
    vongDong = [];
  });

  it('gan: ghi dấu nhánh mờ thiết kế sẵn lên khung hộp và nền che', () => {
    const chieuRa = new ChieuRaHopThoai();
    taoRef(chieuRa);
    expect(pane.querySelector('.cdk-dialog-container')!.hasAttribute(DAU_MO_SAN)).toBe(true);
    expect(nen.hasAttribute(DAU_MO_SAN)).toBe(true);
  });

  it('lệnh đóng đầu: predicate trả false (CDK chưa đóng), pane và nền mang inert + data-ra, khiBatDauRa chạy MỘT lần', () => {
    const khiBatDauRa = vi.fn();
    const chieuRa = new ChieuRaHopThoai({ khiBatDauRa });
    const { ref } = taoRef(chieuRa);

    ref.close('kq');

    expect(hoiDongLai).toBe(false);
    expect(dongThat).not.toHaveBeenCalled();
    for (const el of [pane, nen]) {
      expect(el.hasAttribute('inert')).toBe(true);
      expect(el.hasAttribute(DANG_RA)).toBe(true);
    }
    expect(khiBatDauRa).toHaveBeenCalledTimes(1);
  });

  it('hết hoạt cảnh thì đóng thật đúng một lần với kết quả CŨ', async () => {
    const chieuRa = new ChieuRaHopThoai();
    const { ref } = taoRef(chieuRa);

    ref.close('ket-qua-cu');
    await choChuyenDongXong();

    expect(dongThat).toHaveBeenCalledTimes(1);
    expect(dongThat).toHaveBeenCalledWith('ket-qua-cu');
  });

  it('đối chứng: không hoạt cảnh chiều ra nào (không CSS) thì đóng ngay trong lệnh đóng đầu, vẫn inert và gọi khiBatDauRa', () => {
    pane.className = 'khong-co-css';
    nen.className = 'khong-co-css';
    const khiBatDauRa = vi.fn();
    const chieuRa = new ChieuRaHopThoai({ khiBatDauRa });
    const { ref } = taoRef(chieuRa);

    ref.close('kq');

    expect(dongThat).toHaveBeenCalledTimes(1);
    expect(khiBatDauRa).toHaveBeenCalledTimes(1);
    expect(pane.hasAttribute('inert')).toBe(true);
  });

  it('lệnh đóng thứ hai trong lúc đang ra không làm gì: không gọi khiBatDauRa lại, không đóng thật hai lần', async () => {
    const khiBatDauRa = vi.fn();
    const chieuRa = new ChieuRaHopThoai({ khiBatDauRa });
    const { ref } = taoRef(chieuRa);

    ref.close('a');
    ref.close('b');
    await choChuyenDongXong();

    expect(khiBatDauRa).toHaveBeenCalledTimes(1);
    expect(dongThat).toHaveBeenCalledTimes(1);
    expect(dongThat).toHaveBeenCalledWith('a');
  });

  it('câu hỏi đóng trả false: hộp ở lại — không inert, không khiBatDauRa; hỏi lại được sau đó', () => {
    const khiBatDauRa = vi.fn();
    let cho = false;
    const chieuRa = new ChieuRaHopThoai({ khiBatDauRa });
    const { ref } = taoRef(chieuRa, () => cho);

    ref.close();
    expect(pane.hasAttribute('inert')).toBe(false);
    expect(khiBatDauRa).not.toHaveBeenCalled();
    expect(hoiDongLai).toBe(false);

    cho = true;
    ref.close();
    expect(pane.hasAttribute('inert')).toBe(true);
    expect(khiBatDauRa).toHaveBeenCalledTimes(1);
  });

  it('đóng cưỡng bức (cuongBuc) đóng ngay, bỏ cả câu hỏi: không inert, không chiều ra', () => {
    const hoi = vi.fn(() => false);
    const khiBatDauRa = vi.fn();
    const chieuRa = new ChieuRaHopThoai({ cuongBuc: () => true, khiBatDauRa });
    const { ref } = taoRef(chieuRa, hoi);

    ref.close('x');

    expect(hoiDongLai).toBe(true);
    expect(hoi).not.toHaveBeenCalled();
    expect(khiBatDauRa).not.toHaveBeenCalled();
    expect(pane.hasAttribute('inert')).toBe(false);
  });

  it('dongCoChieuRa bỏ câu hỏi đóng (đã quyết đóng) nhưng vẫn chạy chiều ra', async () => {
    const hoi = vi.fn(() => false);
    const chieuRa = new ChieuRaHopThoai();
    const { ref } = taoRef(chieuRa, hoi);

    chieuRa.gan(ref);
    chieuRa.dongCoChieuRa();
    expect(hoi).not.toHaveBeenCalled();
    expect(pane.hasAttribute('inert')).toBe(true);
    await choChuyenDongXong();
    expect(dongThat).toHaveBeenCalledTimes(1);
  });

  it('gapRut khi đang ra: đóng thật NGAY với kết quả cũ, không đợi hoạt cảnh; hoạt cảnh xong sau đó không đóng lần hai', async () => {
    const chieuRa = new ChieuRaHopThoai();
    const { ref } = taoRef(chieuRa);
    ref.close('cu');
    expect(dongThat).not.toHaveBeenCalled();

    chieuRa.gapRut();

    expect(dongThat).toHaveBeenCalledTimes(1);
    expect(dongThat).toHaveBeenCalledWith('cu');
    await choChuyenDongXong();
    expect(dongThat).toHaveBeenCalledTimes(1);
  });

  it('đối chứng: gapRut khi KHÔNG ở chiều ra là no-op', () => {
    const chieuRa = new ChieuRaHopThoai();
    taoRef(chieuRa);
    chieuRa.gapRut();
    expect(dongThat).not.toHaveBeenCalled();
    expect(vongDong).toEqual([]);
  });

  describe('trả focus ngay lúc lệnh đóng', () => {
    it('focus còn trong pane: về nút đã mở', () => {
      const chieuRa = new ChieuRaHopThoai({ opener });
      const { ref } = taoRef(chieuRa);
      pane.querySelector<HTMLInputElement>('.trong')!.focus();
      expect(document.activeElement).not.toBe(opener);

      ref.close();

      expect(document.activeElement).toBe(opener);
    });

    it('đối chứng: focus đã chuyển sang chỗ khác ngoài pane thì giữ nguyên, không giật về nút mở', () => {
      const khac = document.createElement('button');
      goc.appendChild(khac);
      const chieuRa = new ChieuRaHopThoai({ opener });
      const { ref } = taoRef(chieuRa);
      khac.focus();

      ref.close();

      expect(document.activeElement).toBe(khac);
    });

    it('focus ở thân trang (<body>): về nút đã mở', () => {
      const chieuRa = new ChieuRaHopThoai({ opener });
      const { ref } = taoRef(chieuRa);
      (document.activeElement as HTMLElement | null)?.blur();

      ref.close();

      expect(document.activeElement).toBe(opener);
    });

    it('nút đã mở rời DOM: không ném, không focus vào nút đã gỡ', () => {
      const chieuRa = new ChieuRaHopThoai({ opener });
      const { ref } = taoRef(chieuRa);
      opener.remove();
      pane.querySelector<HTMLInputElement>('.trong')!.focus();

      expect(() => ref.close()).not.toThrow();
      expect(document.activeElement).not.toBe(opener);
    });
  });
});

describe('VungMoRong', () => {
  let vung: VungMoRong;
  let phanTu: HTMLElement;

  beforeEach(() => {
    vung = new VungMoRong(TestBed.inject(Injector));
    phanTu = tao('thu');
    // Vai `expand` có thời lượng > 0 (như CSS thật): chuyển tiếp dài, nên `transitionend` chỉ do ca tự gửi.
    phanTu.style.transition = 'grid-template-rows 5s';
  });

  /** Gửi `transitionend` thật qua bộ nghe, để `currentTarget` đúng như template (`(transitionend)="vung.khiChuyenXong($event)"`). */
  function phatChuyenTiep(dich: HTMLElement, propertyName: string, ben: HTMLElement = dich): void {
    const nghe = (e: Event) => vung.khiChuyenXong(e as TransitionEvent);
    ben.addEventListener('transitionend', nghe);
    dich.dispatchEvent(new TransitionEvent('transitionend', { propertyName, bubbles: true }));
    ben.removeEventListener('transitionend', nghe);
  }

  it('lúc đầu: thu, ẩn', () => {
    expect(vung.dich()).toBe(false);
    expect(vung.hien()).toBe(false);
    expect(vung.mo()).toBe(false);
  });

  it('mở: đích và hiện đổi NGAY, dấu mở chỉ bật sau lần vẽ kế (vùng phải vẽ ở 0fr một lần trước)', () => {
    vung.toggle(phanTu);
    expect(vung.dich()).toBe(true);
    expect(vung.hien()).toBe(true);
    expect(vung.mo(), 'chưa vẽ lần nào thì chưa bật dấu mở').toBe(false);
    TestBed.tick();
    expect(vung.mo()).toBe(true);
  });

  it('thu: đích và dấu mở tắt NGAY, vùng vẫn hiện (còn chuyển tiếp) cho tới khi transitionend', () => {
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    expect(vung.dich()).toBe(false);
    expect(vung.mo()).toBe(false);
    expect(vung.hien()).toBe(true);
  });

  it('transitionend của CHÍNH phần tử với grid-template-rows thì ẩn vùng', () => {
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    phatChuyenTiep(phanTu, 'grid-template-rows');
    expect(vung.hien()).toBe(false);
  });

  it('đối chứng: transitionend của thuộc tính KHÁC (opacity của nội dung) không ẩn vùng', () => {
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    phatChuyenTiep(phanTu, 'opacity');
    expect(vung.hien()).toBe(true);
  });

  it('đối chứng: transitionend nổi lên từ phần tử CON (target ≠ currentTarget) không ẩn vùng', () => {
    const con = document.createElement('span');
    phanTu.appendChild(con);
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    phatChuyenTiep(con, 'grid-template-rows', phanTu);
    expect(vung.hien()).toBe(true);
  });

  it('đối chứng: transitionend đến lúc đang MỞ (đích true) không ẩn vùng — chuyển tiếp mở cũng bắn sự kiện này', () => {
    vung.toggle(phanTu);
    TestBed.tick();
    phatChuyenTiep(phanTu, 'grid-template-rows');
    expect(vung.hien()).toBe(true);
    expect(vung.dich()).toBe(true);
  });

  it('thời lượng hiệu lực 0 (vai expand tắt): transitionend không bao giờ bắn nên vùng ẩn NGAY khi thu', () => {
    phanTu.style.transition = 'none';
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    expect(vung.dich()).toBe(false);
    expect(vung.hien()).toBe(false);
  });

  it('dự phòng: chuyển tiếp bị bỏ giữa chừng, transitionend không bắn — sau 1000 ms vùng vẫn ẩn', async () => {
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    await nghi(900);
    expect(vung.hien()).toBe(true);
    await nghi(250);
    expect(vung.hien()).toBe(false);
  });

  it('mở lại trong lúc đang thu: hẹn dự phòng bị huỷ, vùng không bị ẩn nhầm', async () => {
    vung.toggle(phanTu);
    TestBed.tick();
    vung.toggle(phanTu);
    vung.toggle(phanTu);
    TestBed.tick();
    await nghi(1100);
    expect(vung.dich()).toBe(true);
    expect(vung.hien()).toBe(true);
  });
});
