import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BrandContextMenu } from "@/components/brand-context-menu";
import { CommandMenuLoader } from "@/components/command-menu-loader";
import { LogoMark } from "@/components/logo";
import { MainNav } from "@/components/main-nav";
import { MobileNav } from "@/components/mobile-nav";
import { ModeSwitcher } from "@/components/mode-switcher";
import { NavItemGithub } from "@/components/nav-item-github";
import { SiteSettings } from "@/components/site-settings";
import { SponsorLink } from "@/components/sponsor-link";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { source } from "@/lib/source";

const navItems = [
  { href: ROUTES.DOCS, label: "Docs" },
  { href: ROUTES.DOCS_COMPONENTS, label: "Components" },
];

const hairline = "mx-1 h-4 w-px shrink-0 bg-[var(--int-hairline-strong)]";

export const SiteHeader = () => (
  <header
    className="pointer-events-none sticky top-0 z-50 flex h-(--header-height) w-full items-center"
    style={{ viewTransitionName: "site-header" }}
  >
    <div className="container-wrapper px-3 sm:px-4">
      <div className="mat-nav nav-enter pointer-events-auto mx-auto grid h-12 max-w-5xl grid-cols-[auto_1fr_auto] items-center gap-2 rounded-[16px] px-2 sm:gap-4 sm:px-3">
        <BrandContextMenu>
          <Link
            href={ROUTES.HOME}
            transitionTypes={["nav-back"]}
            className="press flex h-9 shrink-0 items-center gap-2 rounded-[10px] px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="mat-cap grid size-7 shrink-0 place-items-center rounded-[9px]">
              <LogoMark className="size-4 text-[var(--int-ink)]" />
            </span>
            <span className="hidden text-[13.5px] font-semibold tracking-[-0.025em] text-[var(--int-ink)] min-[420px]:inline">
              {SITE.NAME}
            </span>
          </Link>
        </BrandContextMenu>

        <MainNav
          items={navItems}
          className="hidden justify-self-center lg:flex"
        />

        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2 lg:gap-2.5 pointer-coarse:gap-3">
          <MobileNav
            items={navItems}
            tree={source.pageTree}
            className="lg:hidden"
          />

          <div className="hidden md:flex">
            <CommandMenuLoader
              navItems={navItems}
              tree={source.pageTree}
              className="w-32 lg:w-44 xl:w-52"
            />
          </div>

          <span className={`${hairline} hidden sm:block`} />

          <div className="hidden items-center gap-2 sm:flex lg:gap-2.5 pointer-coarse:gap-3">
            <NavItemGithub />
            <SponsorLink />
          </div>

          <span className={hairline} />

          <ModeSwitcher />
          <SiteSettings />

          <Link
            href={ROUTES.DOCS_INSTALLATION}
            transitionTypes={["nav-forward"]}
            className="mat-ink press group/cta ml-0.5 hidden h-9 shrink-0 items-center gap-2 rounded-[9px] px-3.5 text-[13px] font-medium text-[var(--int-on-key)] outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 sm:flex dark:focus-visible:ring-neutral-500"
          >
            Get Started
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  </header>
);
