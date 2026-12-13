/** The app's few icons, drawn as simple outlines. Stroke style is set in global.css. */
const svg = (children: React.ReactNode) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
);

export const LocateIcon = () => svg(<><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="1.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>);
export const SearchIcon = () => svg(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></>);
export const MenuIcon = () => svg(<path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = () => svg(<path d="M6 6l12 12M18 6L6 18" />);
export const BackIcon = () => svg(<path d="M15 5l-7 7 7 7" />);

/** The Dry Sky mark: a dot (you) at the foot of a branching river. */
export const Mark = () => (
  <svg viewBox="0 0 512 512" aria-hidden="true">
    <g fill="none" stroke="var(--water)" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round">
      <path d="M256 366V262" />
      <path d="M256 262l-92-92v-66" />
      <path d="M256 262l92-92v-66" />
      <path d="M256 214V104" />
    </g>
    <circle cx="256" cy="400" r="46" fill="var(--you)" />
  </svg>
);
