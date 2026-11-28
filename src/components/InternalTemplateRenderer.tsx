import React, { Component, Suspense, useMemo } from 'react';
import { loadPackFonts } from '../lib/fontLoader';
import { loadPackTemplate } from '../lib/packLoader';
import { getPack } from '../lib/packRegistry';
import type { TemplateProps } from '../types/invitation';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class TemplateErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
          <h2 style={{ color: '#991b1b' }}>Template Render Error</h2>
          <p style={{ color: '#4b5563' }}>{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const InternalTemplateRenderer: React.FC<{
  packSlug: string;
  templateProps: TemplateProps;
}> = ({ packSlug, templateProps }) => {
  const LazyTemplate = useMemo(() => {
    const pack = getPack(packSlug);
    if (!pack) return null;
    loadPackFonts(pack.manifest.required_fonts);
    return loadPackTemplate(packSlug);
  }, [packSlug]);

  if (!LazyTemplate) {
    return (
      <div style={{ padding: 32, textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
        <h2>Template Not Found</h2>
        <p>The template pack "{packSlug}" is not registered.</p>
      </div>
    );
  }

  return (
    <TemplateErrorBoundary>
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'grid',
              placeItems: 'center',
              background: '#3a0912',
              color: '#ffe9b0',
              fontFamily: 'Playfair Display, serif',
            }}
          >
            Preparing your invitation…
          </div>
        }
      >
        <LazyTemplate {...templateProps} />
      </Suspense>
    </TemplateErrorBoundary>
  );
};
