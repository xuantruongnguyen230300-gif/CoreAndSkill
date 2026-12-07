import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UnitSuffixComponent } from './unit-suffix.component';

@Component({
  imports: [UnitSuffixComponent],
  template: `<app-unit-suffix [unit]="unit" />`,
})
class Host {
  unit = 'kg';
}

describe('UnitSuffixComponent — đơn vị trong khung ô số', () => {
  it('vẽ đúng chữ đơn vị được truyền', () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('kg');
  });
});
