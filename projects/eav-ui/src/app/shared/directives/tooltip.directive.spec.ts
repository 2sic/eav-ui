import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: `
    <button aria-describedby="hint" [eavTooltip]="preview() ? image : text()"
      [eavTooltipTranslate]="key()" [eavTooltipData]="data()" [eavTooltipDisabled]="disabled()"
      [eavTooltipShowDelay]="delay()" [eavTooltipAllowHtml]="html()"
      eavTooltipPlacement="top" [eavTooltipArrow]="true" eavTooltipFontSize="larger">
    </button>
    <ng-template #image><img [alt]="text()" /></ng-template>
  `,
})
class TooltipHost {
  text = signal('<b>Title</b>');
  key = signal('');
  data = signal({ count: 1 });
  disabled = signal(false);
  delay = signal('');
  html = signal(false);
  preview = signal(false);
}

describe('TooltipDirective', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslateService, useValue: {
        instant: (key: string, data: { count: number }) => key + ' ' + data.count,
      } }],
    });
  });

  afterEach(() => vi.useRealTimers());

  function setup() {
    const fixture = TestBed.createComponent(TooltipHost);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const fire = (type: string) => button.dispatchEvent(new Event(type));
    const panel = () => document.body.querySelector<HTMLElement>('.eav-tooltip');
    return { fixture, host: fixture.componentInstance, button, fire, panel };
  }

  it('keeps plain text literal and preserves existing accessible descriptions', () => {
    const { button, fire, panel } = setup();
    fire('mouseenter');
    expect(panel().textContent.trim()).toBe('<b>Title</b>');
    expect(panel().querySelector('b')).toBeNull();
    expect(button.getAttribute('aria-describedby')).toBe('hint ' + panel().id);
    expect(panel().classList.contains('with-arrow')).toBe(true);
    expect(panel().classList.contains('larger')).toBe(true);
    fire('mouseleave');
    expect(button.getAttribute('aria-describedby')).toBe('hint');
    expect(panel()).toBeNull();
  });

  it('updates translation data while focused and dismisses on Escape', () => {
    const { host, fixture, button, fire, panel } = setup();
    host.key.set('Count');
    fixture.detectChanges();
    fire('focus');
    expect(panel().textContent.trim()).toBe('Count 1');
    host.data.set({ count: 2 });
    fixture.detectChanges();
    expect(panel().textContent.trim()).toBe('Count 2');
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(panel()).toBeNull();
  });

  it('cancels delayed tooltips on leave, disable and destruction', () => {
    vi.useFakeTimers();
    const { host, fixture, fire, panel } = setup();
    host.delay.set('500');
    fixture.detectChanges();
    fire('mouseenter');
    vi.advanceTimersByTime(499);
    expect(panel()).toBeNull();
    fire('mouseleave');
    vi.advanceTimersByTime(1);
    expect(panel()).toBeNull();
    fire('mouseenter');
    vi.advanceTimersByTime(500);
    expect(panel()).toBeTruthy();
    host.disabled.set(true);
    fixture.detectChanges();
    expect(panel()).toBeNull();
    host.disabled.set(false);
    fixture.detectChanges();
    fire('mouseenter');
    fixture.destroy();
    vi.advanceTimersByTime(500);
    expect(panel()).toBeNull();
  });

  it('skips empty content and renders opt-in HTML and Angular image previews', () => {
    const { host, fixture, fire, panel } = setup();
    host.text.set('');
    fixture.detectChanges();
    fire('mouseenter');
    expect(panel()).toBeNull();
    host.text.set('<b>Title</b>');
    host.html.set(true);
    fixture.detectChanges();
    fire('mouseenter');
    expect(panel().querySelector('b').textContent).toBe('Title');
    host.preview.set(true);
    fixture.detectChanges();
    expect(panel().querySelector('img').alt).toBe(host.text());
    fixture.destroy();
    expect(panel()).toBeNull();
  });
});
