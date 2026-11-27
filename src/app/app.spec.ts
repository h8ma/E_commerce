import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { EgpCurrencyPipe } from './shared/pipes/egp-currency.pipe';
import { TruncatePipe } from './shared/pipes/truncate.pipe';

describe('App & Shared Pipes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('should create the FreshCart root app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render FreshCart navbar brand', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('FreshCart');
  });

  it('EgpCurrencyPipe formats prices cleanly', () => {
    const pipe = new EgpCurrencyPipe();
    expect(pipe.transform(349)).toBe('349 EGP');
    expect(pipe.transform(null)).toBe('0 EGP');
  });

  it('TruncatePipe shortens long strings', () => {
    const pipe = new TruncatePipe();
    expect(pipe.transform('Short', 20)).toBe('Short');
    expect(pipe.transform('Fresh Organic Egyptian Cotton Shirt', 13)).toBe('Fresh Organic...');
  });
});
