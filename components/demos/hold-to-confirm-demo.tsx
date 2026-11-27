"use client";

import { useState } from "react";

import { HoldToConfirm } from "@/components/interior/hold-to-confirm";

export const HoldToConfirmDemo = () => {
  const [status, setStatus] = useState("Hold for 1.8s to confirm");

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <HoldToConfirm
        onConfirm={() => setStatus("Project deleted")}
        onAbort={() => setStatus("Released early — drained")}
      >
        Delete Project
      </HoldToConfirm>
      <span className="text-[12px] tabular-nums text-muted-foreground">
        {status}
      </span>
    </div>
  );
};
