import { NgTemplateOutlet } from '@angular/common';
import {
  ApplicationRef, Component, ComponentRef, createComponent, Directive, ElementRef, EnvironmentInjector,
  inject, input, OnChanges, OnDestroy, TemplateRef, viewChild,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { NgxFloatUiContentComponent, NgxFloatUiPlacements } from 'ngx-float-ui';

@Component({
  selector: 'app-tooltip-content',
  imports: [NgxFloatUiContentComponent, NgTemplateOutlet],
  template: `
    <float-ui-content>
      @if (template) {
        <ng-container [ngTemplateOutlet]="template" />
      } @else if (html) {
        <div [innerHTML]="text"></div>
      } @else {
        {{ text }}
      }
    </float-ui-content>
  `,
})
class TooltipContent {
  readonly panel = viewChild.required(NgxFloatUiContentComponent);
  template?: TemplateRef<unknown>;
  text = '';
  html = false;
}

@Directive({
  selector: '[eavTooltip], [eavTooltipTranslate]',
  host: {
    '(mouseenter)': 'show()',
    '(focus)': 'show()',
    '(mouseleave)': 'hide()',
    '(blur)': 'hide()',
    '(click)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class TooltipDirective implements OnChanges, OnDestroy {
  readonly eavTooltip = input<string | TemplateRef<unknown> | null>();
  readonly eavTooltipTranslate = input<string | null>();
  readonly eavTooltipDisabled = input<string | boolean | null>();
  readonly eavTooltipData = input<Record<string, unknown> | null>();
  readonly eavTooltipPlacement = input<string | null>();
  readonly eavTooltipShowDelay = input<string | null>();
  readonly eavTooltipAllowHtml = input<boolean | null>();
  readonly eavTooltipArrow = input<boolean | null>();
  readonly eavTooltipFontSize = input<string | null>();

  readonly #host: HTMLElement = inject(ElementRef).nativeElement;
  readonly #translate = inject(TranslateService, { optional: true });
  readonly #environment = inject(EnvironmentInjector);
  readonly #app = inject(ApplicationRef);
  #content?: ComponentRef<TooltipContent>;
  #closing?: ComponentRef<TooltipContent>;
  #timer?: ReturnType<typeof setTimeout>;

  ngOnChanges(): void {
    if (this.#content) {
      this.hide(false);
      this.#open();
    } else if (this.#timer != null) {
      this.hide();
      this.show();
    }
  }

  show(): void {
    if (this.#content || this.#timer != null || this.eavTooltipDisabled()) 
      return;
    
    const delay = Number(this.eavTooltipShowDelay());
    
    if (delay > 0) 
      this.#timer = setTimeout(() => this.#open(), delay);
    else 
      this.#open();
  }

  #open(): void {
    this.#timer = undefined;
    if (this.eavTooltipDisabled() || !this.#host.isConnected) 
      return;
    
    const key = this.eavTooltipTranslate();
    const value = key ? this.#translate?.instant(key, this.eavTooltipData() ?? {}) ?? key : this.eavTooltip();
    
    if (!value) 
      return;

    // Create only visible tooltips. Mount outside scrolling grids and dialog overflow.
    this.#removeClosing();
    const ref = this.#content = createComponent(TooltipContent, { environmentInjector: this.#environment });
    if (value instanceof TemplateRef) 
      ref.instance.template = value;
    else 
      ref.instance.text = String(value);

    ref.instance.html = !!this.eavTooltipAllowHtml();
    this.#app.attachView(ref.hostView);
    this.#host.ownerDocument.body.append(ref.location.nativeElement);
    ref.changeDetectorRef.detectChanges();

    const panel = ref.instance.panel();
    panel.referenceObject = this.#host;
    panel.floatUiOptions = {
      placement: (this.eavTooltipPlacement() || 'bottom') as NgxFloatUiPlacements,
      positionFixed: true,
      boundariesElement: 'body',
      preventOverflow: true,
      disableAnimation: true,
      ariaRole: 'tooltip',
      applyClass: [
        'eav-tooltip',
        this.eavTooltipArrow() && 'with-arrow',
        this.eavTooltipFontSize() === 'larger' && 'larger',
        ref.instance.template && 'preview',
      ].filter(Boolean).join(','),
    };
    const description = this.#host.getAttribute('aria-describedby');
    this.#host.setAttribute('aria-describedby', [description, panel.id].filter(Boolean).join(' '));
    // Floating UI needs the rendered dimensions on the first positioning pass.
    panel.toggleVisibility(true);
    panel.show();
  }

  hide(animate = true): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    
    if (!this.#content) 
      return;
    
    const id = this.#content.instance.panel().id;
    const remaining = this.#host.getAttribute('aria-describedby')?.split(/\s+/).filter(token => token !== id);
    
    if (remaining?.length)
      this.#host.setAttribute('aria-describedby', remaining.join(' '));
    else 
      this.#host.removeAttribute('aria-describedby');
    
    const ref = this.#closing = this.#content;
    this.#content = undefined;

    const element: HTMLElement = ref.instance.panel().floatUiViewRef.nativeElement;
    if (animate)
      element.classList.add('closing');

    const transitions = animate ? element.getAnimations?.() : undefined;
    if (!transitions?.length)
      return this.#removeClosing();

    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      if (this.#closing === ref)
        this.#removeClosing();
    });
  }

  #removeClosing(): void {
    this.#closing?.location.nativeElement.remove();
    this.#closing?.destroy();
    this.#closing = undefined;
  }

  ngOnDestroy(): void {
    this.hide(false);
    this.#removeClosing();
  }
}
