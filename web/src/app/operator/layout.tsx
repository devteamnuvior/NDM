import type { Metadata } from "next";

/** The operators' live chat page: for signed-in clinic staff only, never for search engines, with no site header or footer. */
export const metadata: Metadata = {
  title: "Live chat, NewDermaMed",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function OperatorLayout({ children }: LayoutProps<"/operator">) {
  return children;
}
