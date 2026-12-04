import type { ReactNode } from "react";

const icons = {
  spanner: (
    <path fill="currentColor" fillRule="evenodd" stroke="none" d="M22.6 8.5a5.9 5.9 0 0 0-9.9 1.1H4a2.4 2.4 0 0 0 0 4.8h8.7a5.9 5.9 0 0 0 9.9 1.1h-4.1l-2-3.5 2-3.5h4.1ZM4.8 11.3h4.5a.7.7 0 0 1 0 1.4H4.8a.7.7 0 1 1 0-1.4Z" />
  ),
  flag: (
    <>
      <path d="M4 21V4m0 1c6-5 10 4 16-1v11c-6 5-10-4-16 1" />
      <path fill="currentColor" stroke="none" d="M4 5.1a6.4 6.4 0 0 1 5.5-.9v5.4a6.2 6.2 0 0 0-5.5.8Zm5.5 4.5c1.8.2 3.6 1.3 5.4 1.5v5.5c-1.8-.2-3.6-1.3-5.4-1.5Zm5.4-4c1.8.2 3.6.1 5.1-1.4v5.5c-1.5 1.5-3.3 1.6-5.1 1.4Z" />
    </>
  ),
  ignition: (
    <>
      <path d="M6.1 5.9a8.5 8.5 0 1 0 11.8 0" />
      <path fill="currentColor" stroke="none" d="M9.5 7.6 16 12l-6.5 4.4Z" />
    </>
  ),
  brake: (
    <>
      <path d="M6.1 5.9a8.5 8.5 0 1 0 11.8 0M10 8.5v7m4-7v7" />
    </>
  ),
  garage: (
    <>
      <path d="M3.5 20V8L12 4l8.5 4v12h-17Zm4 0V11h9v9m-9-6h9m-9 3h9" />
    </>
  ),
  helmet: (
    <>
      <path d="M3.5 15.5v-3a8 8 0 0 1 15.5-2.8l1.6 4.1a2.5 2.5 0 0 1-2.3 3.4h-4.5l-2.2 2H7.2a3.7 3.7 0 0 1-3.7-3.7Z" />
      <path d="M19.4 10.7h-7.8a1.4 1.4 0 0 0-.9 2.5l3.2 2.6h6.2" />
    </>
  ),
  close: (
    <>
      <path d="m8 3-5 9 5 9h8l5-9-5-9H8Z" />
      <path d="m9.5 9.5 5 5m0-5-5 5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export default function GarageIcon({ name, reverse = false }: { name: keyof typeof icons; reverse?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {reverse ? <g transform="translate(24 0) scale(-1 1)">{icons[name]}</g> : icons[name]}
    </svg>
  );
}
