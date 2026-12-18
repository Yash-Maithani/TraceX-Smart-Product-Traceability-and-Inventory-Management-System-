/**
 * Centralized user-facing copy and labels (SPEC §5.2, Phase 5 Part A & Part C).
 * Plain statements of what the product does; no marketing language, no invented figures.
 */
export const STRINGS = {
  app: {
    name: 'TraceX'
  },
  common: {
    skipToContent: 'Skip to main content',
    signOut: 'Sign out',
    signOutAll: 'Sign out everywhere',
    retry: 'Try again',
    requestIdLabel: 'Request ID',
    offlineBanner: 'You are offline or the server is unreachable. Changes cannot be saved until connection returns.'
  },
  nav: {
    sidebarLabel: 'Primary navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    mobileDrawerTitle: 'Navigation menu'
  },
  roles: {
    'admin': 'Administrator',
    'manager': 'Manager',
    'factory-manager': 'Factory Manager',
    'quality-inspector': 'Quality Inspector',
    'dispatch-coordinator': 'Dispatch Coordinator'
  },
  theme: {
    light: 'Switch to light theme',
    dark: 'Switch to dark theme',
    paletteLabel: 'Color palette',
    accentLabel: 'Accent color',
    pageImagesLabel: 'Page backdrops',
    pageImagesOn: 'Page images: on',
    pageImagesOff: 'Page images: off',
    palettes: {
      editorial: 'Editorial (warm paper)',
      obsidian: 'Obsidian (cool slate)',
      emerald: 'Emerald (botanical)'
    },
    accents: {
      auto: 'Automatic (palette default)',
      cobalt: 'Cobalt',
      emerald: 'Emerald',
      amber: 'Amber',
      rose: 'Rose'
    }
  },
  auth: {
    loginDocumentTitle: 'Sign in',
    loginLabelTitle: 'Sign in',
    loginLabelSubtitle: 'Use your email or username and your password.',
    usernameLabel: 'Email or username',
    usernamePlaceholder: 'name@example.com or your username',
    usernameRequired: 'Enter your email or username.',
    passwordRequired: 'Enter your password.',
    usernameAssigned: 'Your username is',
    usernameAssignedHint: 'Sign in with it or with your email address.',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    signInBtn: 'Sign in',
    signingInBtn: 'Signing in…',
    requestAccessLink: 'Request access',
    forgotPasswordLink: 'Forgot password?',
    demoBtn: 'Try the demo',
    demoLoadingBtn: 'Opening the demo…',
    demoHint: 'No account? Look around as a read-only visitor. You can see every screen but cannot change anything.',
    demoBanner: 'You are using the read-only demo. You can look at everything, but changes will not be saved.',
    backToLogin: 'Back to sign in',
    sessionExpiredBanner: 'Your session ended. Sign in again to continue.',
    deactivatedBanner: 'Your account has been deactivated. Contact an administrator.',
    rateLimitedBanner: 'Too many attempts. Wait a minute and try again.',

    requestAccessTitle: 'Request access',
    requestAccessSubtitle: 'Submit your name, email address, and role for administrator review.',
    nameLabel: 'Full name',
    namePlaceholder: 'Enter your full name',
    emailLabel: 'Email address',
    emailPlaceholder: 'name@example.com',
    roleLabel: 'Role',
    roleDescriptions: {
      'factory-manager': 'Creates batches and imports production records.',
      'quality-inspector': 'Inspects batches and records pass or fail results.',
      'dispatch-coordinator': 'Dispatches stock from the queue, soonest expiry first.',
      'manager': 'Oversees operations, creates batches and views the team.',
      'admin': 'Manages users, roles and access requests.'
    },
    nameTooShort: 'Enter your full name (at least 2 characters).',
    emailInvalid: 'Enter a valid email address, such as name@example.com.',
    roleRequired: 'Choose the role that matches your work.',
    requestAccessFailed: 'Could not send your request. Try again.',
    submitRequestBtn: 'Submit request',
    requestAccessSuccess: 'Access request submitted. An administrator will review your request and send an invitation link by email.',

    activateTitle: 'Activate your account',
    activateSubtitle: 'Set your account password to receive a 6-digit verification code by email.',
    inviteTokenLabel: 'Invitation code',
    newPasswordLabel: 'New password',
    confirmPasswordLabel: 'Confirm password',
    activateBtn: 'Activate account',
    inviteTokenPlaceholder: 'Paste the code from your invitation email',
    inviteTokenRequired: 'Paste the invitation code from your email.',
    inviteFromLink: 'Your invitation code came with the link. Choose a password to finish.',
    passwordTooShort: 'Password must be at least 8 characters long.',
    passwordHint: 'At least 8 characters.',
    newPasswordPlaceholder: 'At least 8 characters',
    confirmPasswordPlaceholder: 'Type the password again',
    confirmPasswordRequired: 'Type the password again.',
    passwordsDiffer: 'The passwords do not match.',
    inviteExpired: 'This invitation has expired. Ask your administrator to send a new one from the Team page.',
    inviteUsed: 'This invitation was already used. Sign in with your username or email address.',
    inviteInvalid: 'This invitation link does not work. Open the whole link from the email, or ask your administrator to send a new one.',
    activateFailed: 'Could not activate your account. Try again.',

    verifyOtpTitle: 'Enter your email code',
    verifyOtpSubtitle: 'Enter the 6-digit verification code sent to your email address.',
    otpLabel: 'Verification code',
    otpPlaceholder: '6-digit code',
    verifyOtpBtn: 'Verify and sign in',
    resendOtpBtn: 'Resend code',
    resendOtpPrompt: 'Did not get the code?',
    resendOtpWait: (seconds: number) => `Resend code in ${seconds} s`,
    resendOtpEmailFirst: 'Enter your email address to resend the code.',
    resendOtpFailed: 'Could not resend the code. Try again.',
    otpInvalid: 'Enter the 6-digit code from the email.',
    verifyOtpFailed: 'Could not check the code. Try again.',
    resendOtpSuccess: 'If the account is pending verification, a new 6-digit code has been sent.',

    forgotPasswordTitle: 'Forgot password',
    forgotPasswordSubtitle: 'Enter your account email address to receive a 6-digit reset code.',
    sendResetCodeBtn: 'Send reset code',
    forgotPasswordSent: 'If an active account exists for that email address, a 6-digit reset code has been sent.',

    resetPasswordTitle: 'Reset password',
    resetPasswordSubtitle: 'Verify your 6-digit reset code and choose a new password (at least 8 characters).',
    resetPasswordBtn: 'Reset password',
    resetPasswordSuccess: 'Your password has been reset and existing sessions have been revoked. You can now sign in.'
  },
  states: {
    emptyDefaultTitle: 'No records found',
    emptyDefaultBody: 'There are no items matching the current criteria.',
    errorDefaultTitle: 'Unable to load data',
    errorDefaultBody: 'The request could not be completed.',
    forbiddenTitle: 'You do not have access to this page',
    forbiddenTitleFor: (page: string) => `You do not have access to ${page}`,
    forbiddenBody: 'Ask an administrator if you need access.',
    forbiddenBodyFor: (role: string) => `Your role is ${role}. Ask an administrator if you need access.`,
    notFoundTitle: 'Page not found',
    notFoundBody: 'This link does not lead anywhere in TraceX. It may be mistyped or out of date.',
    backToHome: 'Go to the dashboard',
    backToStart: 'Go to the home page',
    superAdminRole: 'Super administrator',
    forbiddenRoles: (roles: readonly string[]) =>
      roles.length === 1 ? `This page is for the ${roles[0]} role.` : `This page is for these roles: ${roles.join(', ')}.`
  },
  publicPages: {
    privacyTitle: 'Privacy policy',
    termsTitle: 'Terms and conditions',
    legalNavLabel: 'Legal'
  }
} as const;

export const en = STRINGS;
