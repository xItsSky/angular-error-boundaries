import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from './app.config';
import { NoticeErrorFallback } from './features/notice/notice-error-fallback';

describe('the configured route boundaries', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('passes the rendering error to the notice fallback without displaying diagnostics', async () => {
    const harness = await RouterTestingHarness.create('/home');
    await harness.navigateByUrl('/notice');
    await harness.fixture.whenStable();
    harness.detectChanges();

    const component: unknown = harness.routeDebugElement?.componentInstance;
    expect(component).toBeInstanceOf(NoticeErrorFallback);
    if (!(component instanceof NoticeErrorFallback)) {
      throw new Error('Expected the notice fallback to be active');
    }

    expect(component.error()?.message).toBe('Unable to format the notice');
    expect(harness.routeNativeElement?.textContent).toContain('Unable to display this notice');
    expect(harness.routeNativeElement?.textContent).not.toContain('Unable to format the notice');

    await harness.navigateByUrl('/home');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Home');
  });

  it('uses the global fallback for preferences and sends the error to the reporting adapter', async () => {
    const output = vi.spyOn(console, 'error');
    const harness = await RouterTestingHarness.create('/home');
    await harness.navigateByUrl('/preferences');
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('This page is unavailable');
    const viewReports = output.mock.calls.filter(([scope]) => scope === '[view]');
    expect(viewReports.length).toBeGreaterThan(0);
    expect(viewReports[0]?.[1]).toBeInstanceOf(Error);
    expect((viewReports[0]?.[1] as Error).message).toBe('Unexpected preferences data');
  });
});
