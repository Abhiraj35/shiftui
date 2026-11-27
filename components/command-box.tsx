"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";

import { CopyButton } from "@/components/copy-button";
import { getIconForPackageManager } from "@/components/icons";
import { RegistryAddButton } from "@/components/registry-add-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextFlip } from "@/components/ui/text-flip";
import { SITE } from "@/constants/site";
import type { PackageManager } from "@/hooks/use-package-manager";
import { usePackageManager } from "@/hooks/use-package-manager";
import { cn } from "@/lib/utils";
import registry from "@/registry.json";

const PILL_SPRING = {
  damping: 34,
  mass: 0.45,
  stiffness: 520,
  type: "spring",
} as const;
const INSTANT = { duration: 0 } as const;

const pmCommands = {
  bun: "bunx --bun",
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn",
};

const registryItemNames = registry.items
  .map((item) => item.name)
  .toSorted((a, b) =>
    a.localeCompare(b, "en", {
      sensitivity: "base",
    })
  );

export const CommandBox = ({ className }: { className?: string }) => {
  const [packageManager, setPackageManager] = usePackageManager();
  const reduced = useReducedMotion();
  const pillTransition = reduced ? INSTANT : PILL_SPRING;

  const currentItemRef = useRef(registryItemNames[0]);

  return (
    <div
      className={cn(
        "mat-panel text-code-foreground relative overflow-hidden rounded-[12px] text-sm shadow-[0_18px_40px_-20px_rgba(15,23,42,0.35)] backdrop-blur-md dark:shadow-[0_20px_44px_-18px_rgba(0,0,0,0.75)]",
        className
      )}
    >
      <Tabs
        className="gap-0"
        onValueChange={(value: string) => {
          setPackageManager(value as PackageManager);
        }}
        value={packageManager}
      >
        <div className="border-border/50 flex items-center justify-between gap-2 border-b px-3 py-2">
          <div className="flex items-center gap-2.5">
            <span className="text-muted-foreground flex size-6 items-center justify-center [&_svg]:size-4">
              {getIconForPackageManager(packageManager)}
            </span>

            <TabsList className="mat-well h-auto gap-0.5 rounded-[8px] p-0.5">
              {Object.entries(pmCommands).map(([key]) => {
                const isActive = packageManager === key;
                return (
                  <TabsTrigger
                    key={key}
                    className="relative h-6.5 rounded-[6px] border-0 bg-transparent px-2.5 text-xs font-medium text-[var(--int-ink-2)] shadow-none transition-colors hover:text-[var(--int-ink)] data-[state=active]:bg-transparent data-[state=active]:text-[var(--int-ink)] data-[state=active]:shadow-none"
                    sound="tabSwitch"
                    value={key}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="command-pm-pill"
                        initial={false}
                        transition={pillTransition}
                        aria-hidden="true"
                        className="mat-cap pointer-events-none absolute inset-0 rounded-[6px]"
                      />
                    )}
                    <span className="relative z-10">{key}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>
        </div>
        <pre className="bg-background/55 dark:bg-black/35 px-4 py-3.5">
          <code
            data-language="bash"
            className="text-left block font-mono text-[13px] text-muted-foreground max-sm:leading-6 sm:text-sm"
          >
            {Object.entries(pmCommands).map(([key, command]) => (
              <TabsContent key={key} value={key} asChild>
                <span className="block sm:inline-block">
                  <span className="select-none text-blue-500">$ </span>
                  {command} shadcn add{" "}
                  <span className="select-none sm:hidden" aria-hidden="true">
                    \
                  </span>
                </span>
              </TabsContent>
            ))}

            <span>{SITE.REGISTRY}/</span>

            <TextFlip
              className="font-medium text-foreground"
              as={motion.span}
              variants={{
                animate: { opacity: 1, y: 0 },
                exit: { opacity: 0, y: 12 },
                initial: { opacity: 0, y: -12 },
              }}
              interval={1.5}
              onIndexChange={(index: number) => {
                currentItemRef.current = registryItemNames[index];
              }}
            >
              {registryItemNames}
            </TextFlip>
          </code>
        </pre>
      </Tabs>

      <RegistryAddButton
        registry={SITE.REGISTRY}
        className="absolute top-2.5 right-10 z-10 h-7 w-7 gap-1.5 border-none px-2 opacity-75 hover:opacity-100 focus-visible:opacity-100 sm:w-auto [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
        variant="ghost"
        size="sm"
      />

      <CopyButton
        className="absolute top-2.5 right-2 z-10 size-7 opacity-75 hover:opacity-100 focus-visible:opacity-100"
        value={() =>
          `${pmCommands[packageManager]} shadcn@latest add ${SITE.REGISTRY}/${currentItemRef.current}`
        }
        event="copy_npm_command"
      />
    </div>
  );
};
