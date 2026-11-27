"use client";

import { Copy } from "lucide-react";

import { Button } from "@/registry/new-york/button";

export const ButtonDemo = () => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Button size="md">Sign up</Button>
    <Button variant="default" size="md" shape="pill">
      <Copy data-icon="inline-start" />
      Explore Moodboards
    </Button>
  </div>
);
