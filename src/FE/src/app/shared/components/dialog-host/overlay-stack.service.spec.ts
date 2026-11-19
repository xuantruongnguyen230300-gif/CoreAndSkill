import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import {
  ApplicationRef,
  Component,
  DestroyRef,
  EnvironmentInjector,
  createEnvironmentInjector,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { OverlayStackService, type OverlayOptions } from './overlay-stack.service';

@Component({ template: '<p>Nội dung lớp</p><button type="button">Nút trong lớp</button>' })
class NoiDungComponent {}

@Component({ template: '' })
class TrangComponent {}

const TUY_CHON: OverlayOptions = {
  initialFocus: 'container',
  focusFirstField: () => undefined,
  closeOnNavigation: true,
};

const tren = (ref: Pick<DialogRef<unknown, unknown>, 'overlayRef'>): HTMLElement =>
  ref.overlayRef.hostElement;

describe('OverlayStackService', () => {
  let stack: OverlayStackService;
  let router: Router;

  async function nhip(): Promise<void> {
    await new Promise<void>((xong) => setTimeout(xong, 0));
    TestBed.inject(ApplicationRef).tick();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'a', component: TrangComponent },
          { path: 'b', component: TrangComponent },
          { path: 'chan', component: TrangComponent, canActivate: [() => false] },
        ]),
      ],
    });
    stack = TestBed.inject(OverlayStackService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    // `Dialog.ngOnDestroy` đóng qua `closePredicate`, nên lớp bị `canClose` chặn sẽ ở lại: gỡ cưỡng bức.
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  });

  describe('chồng lớp', () => {
    it('lớp mở sau nằm trên: lớp bên dưới mang inert, lớp trên cùng thì không', async () => {
      const duoi = stack.open(NoiDungComponent, {}, TUY_CHON);
      expect(tren(duoi).hasAttribute('inert')).toBe(false);

      const tren2 = stack.open(NoiDungComponent, {}, TUY_CHON);
      await nhip();

      expect(tren(duoi).hasAttribute('inert')).toBe(true);
      expect(tren(tren2).hasAttribute('inert')).toBe(false);
    });

    it('lớp trên đóng thì lớp bên dưới hết inert', async () => {
      const duoi = stack.open(NoiDungComponent, {}, TUY_CHON);
      const tren2 = stack.open(NoiDungComponent, {}, TUY_CHON);
      await nhip();

      tren2.close();
      await nhip();

      expect(tren(duoi).hasAttribute('inert')).toBe(false);
    });

    it('gắn data-lop-noi mang id của lớp lên nền của chính lớp đó', () => {
      const ref = stack.open(NoiDungComponent, { hasBackdrop: true }, TUY_CHON);

      expect(ref.overlayRef.backdropElement?.getAttribute('data-lop-noi')).toBe(ref.id);
    });
  });

  describe('đóng lớp', () => {
    it('canClose trả false: đóng trần bị chặn, lớp ở lại', async () => {
      const ref = stack.open(NoiDungComponent, {}, { ...TUY_CHON, canClose: () => false });

      ref.close();
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);
    });

    it('đóng kèm kết quả khác undefined là chủ ý đóng: không hỏi canClose', async () => {
      const hoi = vi.fn(() => false);
      const ref = stack.open(NoiDungComponent, {}, { ...TUY_CHON, canClose: hoi });

      ref.close('luu');
      await nhip();

      expect(hoi).not.toHaveBeenCalled();
      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });

    it('không khai canClose thì cho đóng', async () => {
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      ref.close();
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });

    it('forceClose bỏ qua canClose, và trả cờ cưỡng bức về cho lần đóng kế', async () => {
      const ref = stack.open(NoiDungComponent, {}, { ...TUY_CHON, canClose: () => false });

      stack.forceClose(ref);
      await nhip();
      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);

      const ref2 = stack.open(NoiDungComponent, {}, { ...TUY_CHON, canClose: () => false });
      ref2.close();
      await nhip();
      expect(TestBed.inject(Dialog).openDialogs).toContain(ref2);
    });
  });

  describe('vòng đời theo điều hướng', () => {
    it('lượt điều hướng hoàn tất gỡ lớp có closeOnNavigation, kể cả khi canClose chặn', async () => {
      await router.navigateByUrl('/a');
      const ref = stack.open(NoiDungComponent, {}, { ...TUY_CHON, canClose: () => false });

      await router.navigateByUrl('/b');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });

    it('chỉ đổi query param thì lớp ở lại (lọc, sắp xếp, phân trang trên URL)', async () => {
      await router.navigateByUrl('/a?q=1');
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      await router.navigateByUrl('/a?q=2&trang=3');
      await nhip();
      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);

      await router.navigateByUrl('/a');
      await nhip();
      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);
    });

    it('chỉ đổi fragment thì lớp ở lại', async () => {
      await router.navigateByUrl('/a');
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      await router.navigateByUrl('/a#muc-2');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);
    });

    it('đổi path (dù query giữ nguyên) thì lớp đóng', async () => {
      await router.navigateByUrl('/a?q=1');
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      await router.navigateByUrl('/b?q=1');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });

    it('đổi query rồi đổi path: lớp mở sau lượt đổi query vẫn đóng ở lượt đổi path', async () => {
      await router.navigateByUrl('/a?q=1');
      await router.navigateByUrl('/a?q=2');
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      await router.navigateByUrl('/b');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });

    it('lớp closeOnNavigation=false ở lại sau điều hướng', async () => {
      await router.navigateByUrl('/a');
      const ref = stack.open(NoiDungComponent, {}, { ...TUY_CHON, closeOnNavigation: false });

      await router.navigateByUrl('/b');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);
    });

    it('điều hướng bị guard chặn thì lớp ở lại', async () => {
      await router.navigateByUrl('/a');
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);

      await router.navigateByUrl('/chan');
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).toContain(ref);
    });

    it('lớp mở GIỮA lượt điều hướng không bị lượt đó gỡ (chỉ lớp đã mở trước lượt)', async () => {
      await router.navigateByUrl('/a');
      const truoc = stack.open(NoiDungComponent, {}, TUY_CHON);
      const dieuHuong = router.navigateByUrl('/b');
      const sau = stack.open(NoiDungComponent, {}, TUY_CHON);
      await dieuHuong;
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(truoc);
      expect(TestBed.inject(Dialog).openDialogs).toContain(sau);
    });
  });

  describe('destroyRef của chủ', () => {
    it('chủ bị huỷ thì lớp gỡ ngay, bỏ qua canClose', async () => {
      const moiTruong = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
      const ref = stack.open(
        NoiDungComponent,
        {},
        {
          ...TUY_CHON,
          canClose: () => false,
          destroyRef: moiTruong.get(DestroyRef),
        },
      );

      moiTruong.destroy();
      await nhip();

      expect(TestBed.inject(Dialog).openDialogs).not.toContain(ref);
    });
  });

  describe('trả focus', () => {
    it('đóng lớp thì focus về phần tử đã mở nó', async () => {
      const nutMo = document.createElement('button');
      document.body.appendChild(nutMo);
      nutMo.focus();
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);
      await nhip();

      ref.close();
      await nhip();

      expect(document.activeElement).toBe(nutMo);
      nutMo.remove();
    });

    it('phần tử đã mở rời DOM và không còn lớp nào: focus về <main>, gắn tabindex=-1 nếu chưa có', async () => {
      const main = document.createElement('main');
      document.body.appendChild(main);
      const nutMo = document.createElement('button');
      document.body.appendChild(nutMo);
      nutMo.focus();
      const ref = stack.open(NoiDungComponent, {}, TUY_CHON);
      await nhip();
      nutMo.remove();

      ref.close();
      await nhip();

      expect(document.activeElement).toBe(main);
      expect(main.getAttribute('tabindex')).toBe('-1');
      main.remove();
    });

    it('phần tử đã mở rời DOM nhưng còn lớp bên dưới: không kéo focus về <main>', async () => {
      const main = document.createElement('main');
      document.body.appendChild(main);
      const nutMo = document.createElement('button');
      document.body.appendChild(nutMo);
      nutMo.focus();
      stack.open(NoiDungComponent, {}, TUY_CHON);
      const tren2 = stack.open(NoiDungComponent, {}, TUY_CHON);
      await nhip();
      nutMo.remove();

      tren2.close();
      await nhip();

      expect(document.activeElement).not.toBe(main);
      main.remove();
    });
  });

  describe('initialFocus', () => {
    it('first-field: gọi focusFirstField với .cdk-dialog-container của lớp sau lần vẽ kế', async () => {
      const dat = vi.fn();
      stack.open(
        NoiDungComponent,
        {},
        { ...TUY_CHON, initialFocus: 'first-field', focusFirstField: dat },
      );
      await nhip();

      expect(dat).toHaveBeenCalledTimes(1);
      const goc = dat.mock.calls[0][0] as HTMLElement;
      expect(goc.classList).toContain('cdk-dialog-container');
    });

    it('container: không gọi focusFirstField', async () => {
      const dat = vi.fn();
      stack.open(
        NoiDungComponent,
        {},
        { ...TUY_CHON, initialFocus: 'container', focusFirstField: dat },
      );
      await nhip();

      expect(dat).not.toHaveBeenCalled();
    });
  });
});
