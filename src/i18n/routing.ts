import { defineRouting } from "next-intl/routing";

/** Add "te" and "hi" here once their message files are checked. */
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "as-needed",
});
