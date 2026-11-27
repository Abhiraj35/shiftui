"use client";

export const SiteFooter = () => (
  <footer
    className="group-has-[.section-soft]/body:bg-surface/40 3xl:fixed:bg-transparent group-has-[.docs-nav]/body:pb-20 group-has-[.docs-nav]/body:sm:pb-0 dark:bg-transparent"
    style={{ viewTransitionName: "site-footer" }}
  >
    <div className="container-wrapper px-4 xl:px-6">
      <div className="flex h-(--footer-height) items-center justify-between" />
    </div>
  </footer>
);
