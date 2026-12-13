import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ClipboardCheck, LogIn, QrCode, Truck, UserPlus } from 'lucide-react';
import styles from './AuthLayout.module.css';
import { OfflineBanner, PageBackdrop, SkipLink, StatusBadge, ThemeToggle } from '../components/ui';
import { resolveBackdropKeyForPath, type BackdropKey } from '../routes/backdrops';
import { STRINGS } from '../strings/en';
import { usePageTitle } from '../hooks/usePageTitle';
import { AUTH_LAYOUT_STRINGS as A } from '../strings/authLayout';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footerLinks?: ReactNode;
  backdropKey?: BackdropKey;
  /** Long reading pages (legal, not found): photo band on top and a centred reading column. */
  wide?: boolean;
  /** Browser tab title when the heading already names TraceX ("Sign in to TraceX" becomes "Sign in · TraceX"). */
  documentTitle?: string;
  /** 'label': the sign-in form printed like a TraceX pack label over the full photo (login redesign). */
  layout?: 'split' | 'label';
  /** Small top-right word on the label ("Staff sign-in", "Request access"); defaults to the sign-in one. */
  labelKind?: string;
}

const FEATURE_ICONS = {
  trace: <ClipboardCheck size={18} aria-hidden="true" />,
  fefo: <Truck size={18} aria-hidden="true" />,
  qr: <QrCode size={18} aria-hidden="true" />
} as const;

/**
 * Pages whose form card already offers both ways in (Sign in and Request access), so the preview
 * does not repeat them as buttons (UI fix wave 3, audit: two Sign in buttons on one screen).
 */
const PAGES_WITH_OWN_ENTRY_LINKS = new Set(['/login', '/request-access']);

/** The product preview on the photo: what TraceX does, real status names, and the two ways in. */
function ProductPreview({ showEntryLinks }: { showEntryLinks: boolean }) {
  return (
    <section className={styles.preview} aria-label={A.previewLabel} data-testid="auth-preview">
      <Link to="/" className={styles.wordmark}>
        {STRINGS.app.name}
      </Link>
      <h2 className={styles.previewHeading}>{A.heading}</h2>
      <p className={styles.previewLead}>{A.lead}</p>
      <ul className={styles.featureList}>
        {A.features.map((f) => (
          <li key={f.id}>
            <span className={styles.featureIcon}>{FEATURE_ICONS[f.id]}</span>
            {f.text}
          </li>
        ))}
      </ul>
      <div className={styles.statusPreview} role="group" aria-label={A.statusPreviewLabel}>
        <StatusBadge status="READY" />
        <StatusBadge status="URGENT" />
        <StatusBadge status="ON_HOLD" />
        <StatusBadge status="DISPATCHED" />
      </div>
      {showEntryLinks ? (
        <>
          <nav className={styles.previewActions} aria-label={A.entryLinksLabel}>
            <Link to="/login" className={`${styles.previewButton} ${styles.previewPrimary}`} data-testid="auth-preview-sign-in">
              <LogIn size={16} aria-hidden="true" /> {A.signIn}
            </Link>
            <Link
              to="/request-access"
              className={`${styles.previewButton} ${styles.previewSecondary}`}
              data-testid="auth-preview-request-access"
            >
              <UserPlus size={16} aria-hidden="true" /> {A.requestAccess}
            </Link>
          </nav>
          <p className={styles.previewNote}>{A.newHere}</p>
        </>
      ) : null}
    </section>
  );
}

export function AuthLayout({
  title,
  subtitle,
  children,
  footerLinks,
  backdropKey,
  wide = false,
  documentTitle,
  layout = 'split',
  labelKind
}: AuthLayoutProps) {
  const location = useLocation();
  const resolvedKey = backdropKey ?? resolveBackdropKeyForPath(location.pathname);
  usePageTitle(documentTitle ?? title);

  const card = (
    <section className={`${styles.authCard} ${wide ? styles.authCardWide : ''}`} aria-labelledby="auth-page-heading">
      <div>
        <h1 id="auth-page-heading" className={styles.authTitle}>
          {title}
        </h1>
        {subtitle ? <p className={styles.authSubtitle}>{subtitle}</p> : null}
      </div>
      {children}
      {footerLinks ? <div className={styles.authFooterLinks}>{footerLinks}</div> : null}
    </section>
  );

  const footer = (
    <footer className={styles.pageFooter}>
      <Link to="/privacy">{STRINGS.publicPages.privacyTitle}</Link>
      <Link to="/terms">{STRINGS.publicPages.termsTitle}</Link>
    </footer>
  );

  if (layout === 'label') {
    const L = A.label;
    return (
      <div className={styles.labelRoot}>
        <SkipLink targetId="main-content" />
        <OfflineBanner />
        <PageBackdrop
          backdropKey={resolvedKey}
          variant="full"
          bare
          priority
          className={styles.labelStage}
          testId={`page-backdrop-label-${resolvedKey}`}
        >
          <header className={styles.labelTopbar}>
            <Link to="/" className={styles.labelTopbarBrand}>
              {STRINGS.app.name}
            </Link>
            <ThemeToggle compact />
          </header>
          <main id="main-content" tabIndex={-1} className={styles.labelMain}>
            <section className={styles.labelLegend} aria-labelledby="auth-label-legend-heading" data-testid="auth-label-legend">
              <h2 id="auth-label-legend-heading" className={styles.labelLegendHeading}>
                {L.legendHeading}
              </h2>
              <ol className={styles.labelLegendList} aria-label={L.legendLabel}>
                {L.legend.map((item) => (
                  <li key={item.step}>
                    <span className={styles.labelLegendStep}>{item.step}</span>
                    <span className={styles.labelLegendText}>{item.text}</span>
                  </li>
                ))}
              </ol>
            </section>
            <div className={styles.labelSheet} data-testid="auth-label">
              <section className={styles.label} aria-labelledby="auth-page-heading">
                <div className={styles.labelHead}>
                  <span className={styles.labelBrand}>{L.brand}</span>
                  <span className={styles.labelKind}>{labelKind ?? L.kind}</span>
                </div>
                <ol className={styles.labelRoute} aria-label={L.routeLabel}>
                  {L.route.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <div className={styles.labelTitleBlock}>
                  <h1 id="auth-page-heading" className={styles.labelTitle}>
                    {title}
                  </h1>
                  {subtitle ? <p className={styles.labelSubtitle}>{subtitle}</p> : null}
                </div>
                <div className={styles.labelBody}>{children}</div>
                {footerLinks ? <div className={styles.labelLinks}>{footerLinks}</div> : null}
              </section>
              <aside className={styles.labelStub} aria-label={L.stubLabel} data-testid="auth-label-stub">
                <QrCode size={28} strokeWidth={1.5} aria-hidden="true" className={styles.labelStubIcon} />
                <div>
                  <p className={styles.labelStubTitle}>{L.stubTitle}</p>
                  <p className={styles.labelStubBody}>{L.stubBody}</p>
                </div>
              </aside>
            </div>
          </main>
          <footer className={styles.labelFooter}>
            <span className={styles.labelCredit}>{L.photoCredit}</span>
            <nav className={styles.labelFooterLinks} aria-label={STRINGS.publicPages.legalNavLabel}>
              <Link to="/privacy">{STRINGS.publicPages.privacyTitle}</Link>
              <Link to="/terms">{STRINGS.publicPages.termsTitle}</Link>
            </nav>
          </footer>
        </PageBackdrop>
      </div>
    );
  }

  if (wide) {
    return (
      <div className={styles.authRoot}>
        <SkipLink targetId="main-content" />
        <OfflineBanner />
        <header className={styles.readingHeader}>
          <Link to="/" className={styles.brandLink}>
            {STRINGS.app.name}
          </Link>
          <ThemeToggle compact />
        </header>
        <PageBackdrop backdropKey={resolvedKey} variant="banner" className={styles.readingBand} />
        <main id="main-content" tabIndex={-1} className={styles.readingMain}>
          {card}
        </main>
        {footer}
      </div>
    );
  }

  return (
    <div className={styles.authRoot}>
      <SkipLink targetId="main-content" />
      <OfflineBanner />
      <PageBackdrop
        backdropKey={resolvedKey}
        variant="side"
        priority
        className={styles.authSplit}
        mediaContent={<ProductPreview showEntryLinks={!PAGES_WITH_OWN_ENTRY_LINKS.has(location.pathname)} />}
      >
        <header className={styles.authHeader}>
          <Link to="/" className={styles.brandLink}>
            {STRINGS.app.name}
          </Link>
          <ThemeToggle compact />
        </header>
        <main id="main-content" tabIndex={-1} className={styles.authMain}>
          {card}
        </main>
        {footer}
      </PageBackdrop>
    </div>
  );
}

export { styles as authStyles };
