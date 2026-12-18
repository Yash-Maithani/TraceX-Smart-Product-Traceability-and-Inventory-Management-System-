import { useState, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout, authStyles } from '../../layouts/AuthLayout';
import { Button, Field, PasswordInput, TextInput } from '../../components/ui';
import { useAuth } from '../../auth/AuthContext';
import { consumeAuthReason, peekAuthReason, subscribeTokenChange } from '../../auth/tokenStore';
import { sanitizeNextPath } from '../../auth/RequireAuth';
import { ApiError } from '../../api/client';
import { STRINGS } from '../../strings/en';
import { fetchSetupStatus, signInWithGoogle } from '../../api/endpoints';
import { SETUP_STRINGS } from '../../strings/setup';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { isGoogleSignInEnabled } from '../../lib/googleIdentity';
import { DEMO_PASSWORD, DEMO_USERNAME } from '../../auth/demo';

const loginSchema = z.object({
  username: z.string().trim().min(1, STRINGS.auth.usernameRequired),
  password: z.string().min(1, STRINGS.auth.passwordRequired)
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, setAuthenticatedSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const authReason = useSyncExternalStore(subscribeTokenChange, peekAuthReason, () => null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' }
  });

  const onTryDemo = async () => {
    setDemoLoading(true);
    try {
      await onSubmit({ username: DEMO_USERNAME, password: DEMO_PASSWORD });
    } finally {
      setDemoLoading(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    consumeAuthReason();
    try {
      await login(values.username, values.password);
      const nextTarget = sanitizeNextPath(searchParams.get('next'));
      navigate(nextTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors.length > 0) {
          for (const fe of err.fieldErrors) {
            if (fe.field === 'username' || fe.field === 'password') {
              setError(fe.field, { message: fe.message });
            }
          }
        }
        setServerError(err.message);
      } else {
        setServerError('Unable to sign in. Please try again.');
      }
    }
  };

  const onGoogleCredential = async (credential: string) => {
    setServerError(null);
    consumeAuthReason();
    try {
      const res = await signInWithGoogle(credential);
      if (!res.token || !res.user) throw new Error('Malformed login response from server.');
      setAuthenticatedSession(res.token, res.user);
      navigate(sanitizeNextPath(searchParams.get('next')), { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Google sign-in failed. Please try again.');
    }
  };

  // First-run setup (pick-list #5): point a brand-new install at /setup; a failed check changes nothing
  const setupQuery = useQuery({ queryKey: ['setup', 'status'], queryFn: fetchSetupStatus, retry: false });
  const setupOpen = Boolean(setupQuery.data?.setupRequired && setupQuery.data.setupEnabled);
  const setupDone = searchParams.get('setup') === 'done';

  return (
    <AuthLayout
      layout="label"
      title={STRINGS.auth.loginLabelTitle}
      documentTitle={STRINGS.auth.loginDocumentTitle}
      subtitle={STRINGS.auth.loginLabelSubtitle}
      footerLinks={
        <>
          <Link to="/request-access">{STRINGS.auth.requestAccessLink}</Link>
          <Link to="/forgot-password">{STRINGS.auth.forgotPasswordLink}</Link>
        </>
      }
    >
      {setupDone ? (
        <div role="status" className={`${authStyles.authBanner} ${authStyles.authBannerSuccess}`} data-testid="setup-done-banner">
          {SETUP_STRINGS.createdBanner}
        </div>
      ) : setupOpen ? (
        <div role="status" className={`${authStyles.authBanner} ${authStyles.authBannerWarning}`} data-testid="setup-needed-banner">
          {SETUP_STRINGS.loginNotice} <Link to="/setup">{SETUP_STRINGS.loginNoticeLink}</Link>
        </div>
      ) : null}

      {authReason === 'expired' ? (
        <div
          role="alert"
          className={`${authStyles.authBanner} ${authStyles.authBannerWarning}`}
          data-testid="session-expired-banner"
        >
          {STRINGS.auth.sessionExpiredBanner}
        </div>
      ) : null}

      {authReason === 'deactivated' ? (
        <div
          role="alert"
          className={`${authStyles.authBanner} ${authStyles.authBannerDanger}`}
          data-testid="account-deactivated-banner"
        >
          {STRINGS.auth.deactivatedBanner}
        </div>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className={`${authStyles.authBanner} ${authStyles.authBannerDanger}`}
          data-testid="login-error-banner"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label={STRINGS.auth.usernameLabel} required error={errors.username?.message}>
          <TextInput
            autoComplete="username"
            placeholder={STRINGS.auth.usernamePlaceholder}
            {...register('username')}
          />
        </Field>

        <Field label={STRINGS.auth.passwordLabel} required error={errors.password?.message}>
          <PasswordInput
            autoComplete="current-password"
            placeholder={STRINGS.auth.passwordPlaceholder}
            {...register('password')}
          />
        </Field>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          isLoading={isSubmitting}
          loadingText={STRINGS.auth.signingInBtn}
        >
          {STRINGS.auth.signInBtn}
        </Button>
      </form>

      <div className={authStyles.authFooterLinks} data-testid="login-demo-section">
        <p className={authStyles.demoHint}>{STRINGS.auth.demoHint}</p>
        <Button
          type="button"
          variant="secondary"
          fullWidth
          isLoading={demoLoading}
          loadingText={STRINGS.auth.demoLoadingBtn}
          disabled={isSubmitting}
          onClick={() => void onTryDemo()}
          data-testid="login-demo-btn"
        >
          {STRINGS.auth.demoBtn}
        </Button>
      </div>

      {isGoogleSignInEnabled() ? (
        <div className={authStyles.authFooterLinks} data-testid="login-google-section">
          <GoogleSignInButton onCredential={(c) => void onGoogleCredential(c)} testId="login-google-btn" />
        </div>
      ) : null}
    </AuthLayout>
  );
}
