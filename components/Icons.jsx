// Simple original line icons.
const Line = ({ children, size = 24, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
);

export const InfoIcon = (p) => <Line {...p}><circle cx="12" cy="12" r="9.2" /><path d="M12 11v5M12 8h.01" /></Line>;
export const HeadsetIcon = (p) => <Line {...p}><path d="M4 15v-3a8 8 0 0 1 16 0v3M20 17c0 2-3 3-7 3" /><rect x="4" y="12.5" width="3.5" height="6" rx="1.7" /><rect x="16.5" y="12.5" width="3.5" height="6" rx="1.7" /></Line>;
export const GridIcon = (p) => <Line {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></Line>;
export const HelpIcon = (p) => <Line {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" /></Line>;
export const MoonIcon = (p) => <Line {...p}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></Line>;
export const PipesIcon = (p) => <Line {...p}><path d="M4 20V10M8 20V6M12 20V3M16 20V6M20 20V10M3 20h18" /></Line>;

// Neutral stand-ins for browser and system marks.
export const BrowserMark = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="#e0453a" /><path d="M12 12 2 17.8A11.5 11.5 0 0 0 17.8 22Z" fill="#2a9a4d" /><path d="M12 12 17.8 22A11.5 11.5 0 0 0 22 6.2Z" fill="#f4bd18" /><circle cx="12" cy="12" r="5.4" fill="#fff" /><circle cx="12" cy="12" r="4.2" fill="#2874e6" /></svg>
);
export const DesktopMark = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="#0078d4" aria-hidden="true"><path d="M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z" /></svg>
);
export const LaptopMark = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="11" rx="1.5" fill="currentColor" /><path d="M2 17.5h20l-1 1.8H3Z" fill="currentColor" /></svg>
);
