import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface StepItem {
  num: string;
  label: string;
  path: string;
  enabled: boolean;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { bagCount, lastOrder, toast, dismissToast } = useStore();

  const steps: StepItem[] = [
    { num: '01', label: 'CATALOGUE', path: '/', enabled: true },
    { num: '02', label: 'BAG', path: '/bag', enabled: true },
    { num: '03', label: 'COUPONS', path: '/coupons', enabled: true },
    { num: '04', label: 'CHECKOUT', path: '/checkout', enabled: bagCount > 0 },
    { num: '05', label: 'SUCCESS', path: '/success', enabled: Boolean(lastOrder) },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0e8] text-[#121210] selection:bg-[#e8ff42] selection:text-[#121210]">
      {/* Subtle SVG film grain overlay */}
      <svg className="film-grain no-print" aria-hidden="true">
        <filter id="quickeee-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#quickeee-noise)" />
      </svg>

      {/* Top Editorial Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-[#f3f0e8]/95 backdrop-blur-sm border-b border-[#121210]/20">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 gap-3">
          {/* Brand Logo */}
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 group"
            aria-label="QUICKEEE home"
          >
            <span className="text-[20px] sm:text-[22px] font-black tracking-[-0.05em] text-[#121210]">
              QUICKEEE<sup className="font-mono-tech text-[9px] font-normal ml-0.5">®</sup>
            </span>
            <span className="hidden md:inline-block border border-[#121210]/25 bg-[#e8ff42] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.12em]">
              DROP 04
            </span>
          </Link>

          {/* Desktop 5-Screen Flow Timeline */}
          <nav
            aria-label="Shopping flow steps"
            className="hidden lg:flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em]"
          >
            {steps.map((step, idx) => {
              const active = isActive(step.path);
              return (
                <React.Fragment key={step.num}>
                  {idx > 0 && (
                    <span className="w-5 h-px bg-[#121210]/25" aria-hidden="true" />
                  )}
                  {step.enabled ? (
                    <Link
                      to={step.path}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2 transition-colors ${
                        active
                          ? 'bg-[#121210] text-[#f3f0e8]'
                          : 'text-[#57554d] hover:text-[#121210]'
                      }`}
                    >
                      <span className={active ? 'text-[#e8ff42]' : 'text-[#57554d]'}>
                        {step.num}
                      </span>
                      <span>{step.label}</span>
                    </Link>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[#121210]/30 cursor-not-allowed"
                      aria-disabled="true"
                    >
                      <span>{step.num}</span>
                      <span>{step.label}</span>
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right Action Pill: Bag Counter */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/coupons"
              className="hidden sm:inline-flex min-h-[44px] items-center px-3 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#121210] hover:underline underline-offset-4"
            >
              Coupons
            </Link>
            <Link
              to="/bag"
              aria-label={`Open shopping bag, ${bagCount} items`}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#121210] bg-[#faf8f3] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#121210] transition-colors hover:bg-[#e8ff42]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  bagCount > 0 ? 'bg-[#2449d8]' : 'bg-[#68ad35]'
                }`}
                aria-hidden="true"
              />
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>BAG</span>
              <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#121210] px-1.5 py-0.5 text-[10px] font-medium text-[#e8ff42]">
                {bagCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile/Tablet Compact 5-Step Strip */}
        <div className="lg:hidden border-t border-[#121210]/15 bg-[#ebe6da]/70 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-between px-3 py-2 gap-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.08em] whitespace-nowrap">
            {steps.map((step, idx) => {
              const active = isActive(step.path);
              return (
                <React.Fragment key={step.num}>
                  {idx > 0 && <span className="text-[#121210]/30">/</span>}
                  {step.enabled ? (
                    <Link
                      to={step.path}
                      className={`px-2 py-1 ${
                        active
                          ? 'bg-[#121210] text-[#e8ff42]'
                          : 'text-[#57554d] hover:text-[#121210]'
                      }`}
                    >
                      {step.num} {step.label}
                    </Link>
                  ) : (
                    <span className="px-2 py-1 text-[#121210]/30">
                      {step.num} {step.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-x-clip">{children}</main>

      {/* Editorial Footer */}
      <footer className="no-print border-t border-[#121210] bg-[#121210] text-[#f3f0e8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#f3f0e8]/15">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#e8ff42]">
                QUICKEEE OBJECTS · ISSUE 04
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-[-0.04em]">
                Built for makers &amp;{' '}
                <span className="font-serif-editorial font-light">night owls.</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 font-mono-tech text-[11px] uppercase tracking-[0.12em]">
              <Link
                to="/"
                className="min-h-[44px] inline-flex items-center border border-[#f3f0e8]/30 px-4 py-2 hover:bg-[#e8ff42] hover:text-[#121210] hover:border-[#e8ff42] transition-colors"
              >
                Catalogue
              </Link>
              <Link
                to="/bag"
                className="min-h-[44px] inline-flex items-center border border-[#f3f0e8]/30 px-4 py-2 hover:bg-[#e8ff42] hover:text-[#121210] hover:border-[#e8ff42] transition-colors"
              >
                Bag ({bagCount})
              </Link>
              <Link
                to="/coupons"
                className="min-h-[44px] inline-flex items-center border border-[#f3f0e8]/30 px-4 py-2 hover:bg-[#e8ff42] hover:text-[#121210] hover:border-[#e8ff42] transition-colors"
              >
                Coupons
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono-tech text-[10px] uppercase tracking-[0.13em] text-[#f3f0e8]/65">
            <span>QUICKEEE® STUDIO STOREFRONT · ALL PRICES IN INR (₹)</span>
            <span>SANDBOX CHECKOUT · NO REAL PAYMENTS PROCESSED</span>
          </div>
        </div>
      </footer>

      {/* Floating Toast with optional Undo */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-24 lg:bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 sm:max-w-sm"
        >
          <div className="flex items-center justify-between gap-3 border border-[#121210] bg-[#121210] text-[#f3f0e8] px-4 py-3 shadow-[4px_4px_0_#e8ff42]">
            <span className="text-sm font-medium">{toast.text}</span>
            <div className="flex items-center gap-2 shrink-0">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={toast.onAction}
                  className="min-h-[36px] px-3 bg-[#e8ff42] text-[#121210] font-mono-tech text-[11px] font-medium uppercase tracking-[0.1em] hover:bg-[#f3f0e8] transition-colors"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#f3f0e8]/70 hover:text-[#f3f0e8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
