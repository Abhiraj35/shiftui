import { track } from "@vercel/analytics";

const EVENT_NAMES = [
  "copy_npm_command",
  "copy_usage_import_code",
  "copy_usage_code",
  "copy_primitive_code",
  "copy_theme_code",
  "copy_block_code",
  "copy_chunk_code",
  "enable_lift_mode",
  "copy_chart_code",
  "copy_chart_theme",
  "copy_chart_data",
  "copy_color",
  "set_layout",
  "open_command_menu",
  "click_edit_page",
  "click_registry_add_button",
  "copy_registry_command",
  "keyboard_shortcut_navigate",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export type EventProperties = Record<string, string | number | boolean | null>;

export interface Event {
  name: EventName;
  properties?: EventProperties;
}

const EVENT_NAME_SET: ReadonlySet<string> = new Set(EVENT_NAMES);

/**
 * Sends a typed analytics event.
 *
 * Validation is intentionally lightweight: the event names are a closed
 * union at compile time, so a runtime schema parser (and its bundle cost)
 * is not needed in the browser.
 */
export const trackEvent = (input: Event): void => {
  if (
    process.env.NODE_ENV !== "production" &&
    !EVENT_NAME_SET.has(input.name)
  ) {
    console.warn(`[analytics] Unknown event name: ${input.name}`);
    return;
  }

  track(input.name, input.properties);
};
