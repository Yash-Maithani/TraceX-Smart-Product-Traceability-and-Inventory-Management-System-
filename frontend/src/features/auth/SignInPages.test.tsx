import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../../hooks/useTheme';
import { ToastProvider } from '../../components/ui';
import { AuthProvider } from '../../auth/AuthContext';
import { ActivatePage, ForgotPasswordPage, LoginPage, RequestAccessPage, VerifyOtpPage } from '../../pages';
import { STRINGS } from '../../strings/en';
import { RESEND_COOLDOWN_SECONDS } from './VerifyOtpPage';
import { inviteProblemMessage } from './ActivatePage';

function renderRoute(initialEntry: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AuthProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/request-access" element={<RequestAccessPage />} />
                <Route path="/activate" element={<ActivatePage />} />
                <Route path="/verify-otp" element={<VerifyOtpPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Routes>
            </AuthProvider>
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('sign-in and access pages (UI fix wave 3)', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('shows one Sign in button on the sign-in page, and the other access pages use the same label', () => {
    const { unmount } = renderRoute('/login');
    expect(document.title).toBe('Sign in · TraceX');
    expect(screen.queryByTestId('auth-preview-sign-in')).toBeNull();
    expect(screen.getAllByRole('button', { name: STRINGS.auth.signInBtn })).toHaveLength(1);
    unmount();

    const forgot = renderRoute('/forgot-password');
    expect(screen.getByTestId('auth-label')).toHaveTextContent('Password reset');
    expect(screen.queryByTestId('auth-preview')).toBeNull();
    forgot.unmount();

    renderRoute('/request-access');
    expect(screen.getByTestId('auth-label')).toHaveTextContent('New account');
    expect(screen.queryByTestId('auth-preview')).toBeNull();
  });

  it('prints the sign-in form as a pack label with a shopper stub and no product preview', () => {
    renderRoute('/login');
    const label = screen.getByTestId('auth-label');
    expect(label).toContainElement(screen.getByRole('heading', { level: 1, name: STRINGS.auth.loginLabelTitle }));
    const steps = screen.getByRole('list', { name: 'What TraceX records for each batch' });
    expect(steps.querySelectorAll('li')).toHaveLength(4);
    expect(screen.getByTestId('auth-label-stub')).toHaveTextContent('Scan the QR code on it with your phone camera');
    expect(screen.queryByTestId('auth-preview')).toBeNull();
    expect(screen.getByTestId('page-backdrop-label-auth')).toBeInTheDocument();
    // The legend beside the label explains the same four steps
    const legend = screen.getByRole('list', { name: 'How to read the label' });
    expect(Array.from(legend.querySelectorAll('li')).map((li) => li.firstChild?.textContent)).toEqual([
      'Farm lot',
      'Pack',
      'Inspect',
      'Dispatch'
    ]);
  });

  it('starts the access request with no role picked and asks for one', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderRoute('/request-access');
    expect(screen.queryByTestId('auth-preview-request-access')).toBeNull();
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked();
    }
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'asha@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: STRINGS.auth.submitRequestBtn }));
    expect(await screen.findByText(STRINGS.auth.roleRequired)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('hides the invitation code field when the email link carries it', () => {
    const { unmount } = renderRoute('/activate?token=abc123');
    expect(screen.queryByLabelText(new RegExp(STRINGS.auth.inviteTokenLabel, 'i'))).toBeNull();
    expect(screen.getByTestId('invite-from-link')).toBeInTheDocument();
    unmount();

    renderRoute('/activate');
    expect(screen.getByLabelText(new RegExp(STRINGS.auth.inviteTokenLabel, 'i'))).toBeInTheDocument();
  });

  it('explains an expired or used invitation in plain words', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ success: false, code: 'AUTH_INVALID_TOKEN', error: 'Invitation token has expired' }, 400)
    );
    renderRoute('/activate?token=old-token');
    fireEvent.change(screen.getByLabelText(/^New password/i), { target: { value: 'StrongPass123!' } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), { target: { value: 'StrongPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: STRINGS.auth.activateBtn }));
    expect(await screen.findByTestId('activate-error')).toHaveTextContent(STRINGS.auth.inviteExpired);

    expect(inviteProblemMessage('Invitation token has already been used')).toBe(STRINGS.auth.inviteUsed);
    expect(inviteProblemMessage('Invalid or expired invitation token')).toBe(STRINGS.auth.inviteInvalid);
  });

  it('waits before the verification code can be sent again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ success: true, data: { message: 'Code sent.' } }));
    renderRoute('/verify-otp?email=asha%40example.com');
    const resend = screen.getByTestId('resend-otp-btn');
    expect(resend).toHaveTextContent(STRINGS.auth.resendOtpBtn);
    fireEvent.click(resend);
    await waitFor(() => expect(screen.getByTestId('resend-otp-btn')).toBeDisabled());
    expect(screen.getByTestId('resend-otp-btn')).toHaveTextContent(STRINGS.auth.resendOtpWait(RESEND_COOLDOWN_SECONDS));
    // The countdown ticks once a second; each tick schedules the next one.
    for (let i = 0; i < RESEND_COOLDOWN_SECONDS; i += 1) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
    }
    await waitFor(() => expect(screen.getByTestId('resend-otp-btn')).toBeEnabled());
  });

  it('shows the theme switch as an icon button with a tooltip on public pages', () => {
    renderRoute('/login');
    const toggle = screen.getByTestId('theme-toggle');
    expect(toggle).toHaveAttribute('title');
    expect(toggle).toHaveAccessibleName(/Switch to (dark|light) theme/);
    expect(toggle.textContent).toBe('');
  });
});
