// Public side: everything anyone can see without signing in.
//
// Boundary rule: nothing in this group may read a private table, and nothing here may
// import lib/gtm/private. Public data goes through lib/gtm/public, which only ever
// reads rows with visibility = 'public'. scripts/check-public-boundary.mjs runs before
// every build and fails it if a file here names a private table.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
