import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { CoreAppShell } from './app-shell.component';
import { CoreSidenav } from './sidenav.component';
import { CoreTopbar } from './topbar.component';

@Component({ template: '' })
class Blank {}

/** Khe `[coreShellBanner]` — hàng riêng dưới thanh đầu, trên hàng (dải | nội dung); trống thì không chiếm chỗ. */
@Component({
  imports: [CoreAppShell, CoreTopbar, CoreSidenav],
  template: `
    <core-app-shell>
      <core-topbar><a coreTopbarStart href="/">Ứng dụng</a></core-topbar>
      @if (hien()) {
        <div coreShellBanner id="dai">Dải của khung</div>
      }
      <core-sidenav [items]="[]" />
      <h1>Trang</h1>
    </core-app-shell>
  `,
})
class Host {
  readonly hien = signal(true);
}

describe('CoreAppShell — khe [coreShellBanner]', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([{ path: '**', component: Blank }]),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('dải nằm sau thanh đầu, trước dải điều hướng, ngoài vùng cuộn <main>', async () => {
    const fixture = await setup();
    const goc = fixture.nativeElement as HTMLElement;

    const dai = goc.querySelector<HTMLElement>('#dai')!;
    const header = goc.querySelector('header')!;
    const nav = goc.querySelector('nav')!;
    expect(dai.closest('main'), 'dải không được trong vùng cuộn').toBeNull();
    expect(header.compareDocumentPosition(dai) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dai.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(getComputedStyle(dai.parentElement!).display).not.toBe('none');
  });

  it('không có dải: hàng của khe không chiếm chỗ', async () => {
    const fixture = await setup();
    fixture.componentInstance.hien.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    const hang = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.core-app-shell__dai',
    )!;
    expect(hang.childElementCount).toBe(0);
    expect(getComputedStyle(hang).display).toBe('none');
  });
});
