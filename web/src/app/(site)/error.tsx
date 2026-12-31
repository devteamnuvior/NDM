"use client";

import { ErrorView } from "@/components/error/error-view";

/**
 * A page of the site that failed in the browser (in place of Next.js's black "This page couldn't load" screen): it is
 * loaded again once by itself, and only if that fails too the visitor sees the message, between the site's header and footer.
 */
export default function SiteError({ error }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} />;
}
