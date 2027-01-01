import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';
import PerfectScrollbar from 'perfect-scrollbar';

@Directive({ selector: '[uiScroll]', standalone: true })
export class ScrollArea implements AfterViewInit, OnDestroy {
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private zone = inject(NgZone);
  private scrollbar?: PerfectScrollbar;
  private resize?: ResizeObserver;

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.scrollbar = new PerfectScrollbar(this.host, {
        suppressScrollX: true,
        wheelPropagation: false,
        minScrollbarLength: 24,
        handlers: ['click-rail', 'drag-thumb', 'wheel', 'touch']
      });
      this.resize = new ResizeObserver(() => this.scrollbar?.update());
      this.resize.observe(this.host);
      if (this.host.firstElementChild) this.resize.observe(this.host.firstElementChild);
    });
  }

  ngOnDestroy() {
    this.resize?.disconnect();
    this.scrollbar?.destroy();
  }
}
