"use client";

import { useEffect } from "react";

/**
 * Marks the document while a legal page is the page being shown (the class `lg-print` on <html>), so its
 * print rule can hide the site header and footer, which sit outside <main>. A class set here, not a
 * "the page contains a legal <main>" selector (`body:has(...)`): with such a selector the browser works
 * the whole page's styles out again whenever any element is added, on every page. Renders nothing.
 */
export function LegalPrint() {
  useEffect(() => {
    document.documentElement.classList.add("lg-print");
    return () => document.documentElement.classList.remove("lg-print");
  }, []);
  return null;
}
