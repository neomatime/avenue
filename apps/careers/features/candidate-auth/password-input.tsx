"use client";

import { Input } from "@avenue/ui";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type ComponentProps } from "react";

export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type" | "label"> & { label?: string }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Input
      label="Password"
      {...props}
      type={visible ? "text" : "password"}
      icon={<Lock />}
      trailing={
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label="Show password" className="inline-flex size-11 items-center justify-center">
          <Icon aria-hidden="true" className="size-4.5" />
        </button>
      }
    />
  );
}
