/**
 * Sign-in shell copy (redesign R4, DESIGN.md AuthSplitLayout). The preview says plainly what TraceX
 * does; it shows real status names and no numbers, so nothing reads as made-up data.
 */
export const AUTH_LAYOUT_STRINGS = {
  previewLabel: 'About TraceX',
  heading: 'Batch records from farm to dispatch',
  lead: 'TraceX keeps every production batch of TraceX Technologies in one place: where it came from, how fresh it is, whether it passed inspection, and when it shipped.',
  features: [
    { id: 'trace', text: 'Follow each batch from the farm lot to the buyer' },
    { id: 'fefo', text: 'Ship the batch that expires first' },
    { id: 'qr', text: 'Shoppers scan the pack to see where it came from' }
  ],
  statusPreviewLabel: 'Freshness labels used across TraceX',
  entryLinksLabel: 'Sign in or request access',
  signIn: 'Sign in',
  requestAccess: 'Request access',
  newHere: 'New to TraceX? Ask for an account and an administrator will review it.',
  /** Sign-in pack label (login redesign): the form is printed like a TraceX batch label. */
  label: {
    brand: 'TraceX',
    kind: 'Staff sign-in',
    kindRequestAccess: 'New account',
    kindPassword: 'Password reset',
    route: ['Farm lot', 'Pack', 'Inspect', 'Dispatch'],
    routeLabel: 'What TraceX records for each batch',
    stubLabel: 'For shoppers',
    stubTitle: 'Bought a TraceX pack?',
    stubBody: 'Scan the QR code on it with your phone camera to see where it came from. You do not need an account.',
    photoCredit: 'Terrace farms, Uttarakhand. Photo: Ketan Pandey, Unsplash.',
    /** The legend beside the label explains its four steps, in the same order and numbers. */
    legendHeading: 'Know every batch from farm lot to shelf',
    legendLabel: 'How to read the label',
    legend: [
      { step: 'Farm lot', text: 'The source lot and the farmer it came from are recorded when the batch is made.' },
      { step: 'Pack', text: 'Each batch gets a code, a pack date, a best-before date and a QR label for the pack.' },
      { step: 'Inspect', text: 'A quality inspector answers eight checks. A failed inspection puts the batch on hold.' },
      { step: 'Dispatch', text: 'The batch that expires first ships first, and shoppers scan the pack to see where it came from.' }
    ]
  }
} as const;
