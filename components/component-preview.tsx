import type { ReactNode } from "react";

import { ComponentSource } from "@/components/component-source";
import { cn } from "@/lib/utils";

export const ComponentPreview = ({
  name,
  src,
  title,
  className,
  children,
}: {
  name?: string;
  src?: string;
  title?: string;
  className?: string;
  children?: ReactNode;
}) => (
  <>
    <div
      data-slot="component-preview"
      className={cn(
        "flex min-h-64 w-full items-center justify-center rounded-lg border border-border/60 bg-muted/20 p-10",
        className
      )}
    >
      {children}
    </div>
    <ComponentSource name={name} src={src} title={title} />
  </>
);
