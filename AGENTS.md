# Presentation conventions

- Refine shared controls in `src/components/ui` and theme tokens in `src/index.css`; this keeps existing pages consistent without changing domain behavior.
- Keep overlays viewport-bounded with internal scrolling; long forms must remain usable on small screens.
- Keep sidebar collapse desktop-only in presentation; mobile navigation must retain labels and accessible touch targets.