"use client";

import { createClient } from "@/lib/supabase/client";

export default function Shell({
  children,
  staff = false,
}: {
  children: React.ReactNode;
  staff?: boolean;
}) {
  async function logout() {
    await createClient().auth.signOut();
    window.location.href = "/auth/login";
  }

  return (
    <div className="bp fixed inset-0 z-50 overflow-auto">
      {staff && (
        <header className="bp-bar">
          <span className="bp-brand">BarberPass</span>
          <button onClick={logout} aria-label="Logout" className="bp-out">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
          </button>
        </header>
      )}
      <div className="mx-auto w-full max-w-3xl p-5">{children}</div>
    </div>
  );
}