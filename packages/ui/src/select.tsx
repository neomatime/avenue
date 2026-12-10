"use client";

import * as Menu from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { Field, control, describe, type FieldMeta } from "./field";

type Option = { value: string; label: string };

// Radix does not allow an empty item value, which "All …" and placeholder options use.
const EMPTY = "__empty__";

function readOptions(children: ReactNode): Option[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ComponentProps<"option">>(child)) return [];
    if (child.type === Fragment) return readOptions(child.props.children);
    const label = Children.toArray(child.props.children).join("");
    return [{ value: String(child.props.value ?? label), label }];
  });
}

const scrollButton = "flex h-6 items-center justify-center text-muted";

/**
 * Dropdown in the AVENUE design. It keeps a hidden native <select> as the value holder, so
 * <option> children, form submission, autofill and react-hook-form's `register` work as usual.
 */
export function Select({
  label,
  error,
  hint,
  optional,
  icon,
  hideLabel,
  className,
  id,
  name,
  children,
  ref,
  value,
  defaultValue,
  required,
  disabled,
  onChange,
  onBlur,
  ...props
}: ComponentProps<"select"> & FieldMeta) {
  const key = id ?? name ?? label;
  const options = readOptions(children);
  const native = useRef<HTMLSelectElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState(String(defaultValue ?? options[0]?.value ?? ""));
  const current = value === undefined ? own : String(value);
  const selected = options.find((option) => option.value === current);

  // A form library may set the native value when it attaches; show what it holds.
  useEffect(() => {
    if (value === undefined && native.current) setOwn(native.current.value);
  }, [value]);

  function pick(next: string) {
    const element = native.current;
    if (!element) return;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(element, next === EMPTY ? "" : next);
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  return (
    <Field {...{ label, error, hint, optional, icon, hideLabel, className }} id={key} required={required}>
      <select
        {...props}
        ref={(element) => {
          native.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        name={name}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute bottom-0 left-1/2 size-px opacity-0"
        // Validation focuses the registered element: pass that on to the visible control.
        onFocus={() => trigger.current?.focus()}
        onChange={(event) => {
          setOwn(event.target.value);
          onChange?.(event);
        }}
      >
        {children}
      </select>

      <Menu.Root value={current === "" ? EMPTY : current} onValueChange={pick} disabled={disabled}>
        <Menu.Trigger
          ref={trigger}
          id={key}
          type="button"
          aria-required={required || undefined}
          aria-invalid={!!error}
          aria-describedby={describe(key, error, hint)}
          onBlur={() => native.current && onBlur?.({ target: native.current, type: "blur" } as unknown as React.FocusEvent<HTMLSelectElement>)}
          className={cn(control, "group flex cursor-pointer items-center justify-between gap-2 pl-3.5 pr-3.5 text-left disabled:cursor-not-allowed disabled:opacity-60", icon && "pl-11")}
        >
          <span className="truncate">
            <Menu.Value>{selected?.label}</Menu.Value>
          </span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform duration-300 group-data-[state=open]:rotate-180" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            position="popper"
            sideOffset={6}
            className="z-50 max-h-[min(25rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-1rem)] animate-menu overflow-hidden rounded-lg border border-line bg-white p-1 text-sm text-ink shadow-raised"
          >
            <Menu.ScrollUpButton className={scrollButton}>
              <ChevronUp aria-hidden="true" className="size-4" />
            </Menu.ScrollUpButton>
            <Menu.Viewport>
              {options.map((option) => (
                <Menu.Item
                  key={option.value}
                  value={option.value === "" ? EMPTY : option.value}
                  className="relative flex min-h-10 cursor-pointer select-none items-center rounded-md py-2 pl-3 pr-9 outline-none transition-colors duration-150 data-[highlighted]:bg-ice-soft data-[state=checked]:font-semibold data-[state=checked]:text-blue"
                >
                  <Menu.ItemText>{option.label}</Menu.ItemText>
                  <Menu.ItemIndicator className="absolute right-3">
                    <Check aria-hidden="true" className="size-4" />
                  </Menu.ItemIndicator>
                </Menu.Item>
              ))}
            </Menu.Viewport>
            <Menu.ScrollDownButton className={scrollButton}>
              <ChevronDown aria-hidden="true" className="size-4" />
            </Menu.ScrollDownButton>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </Field>
  );
}
