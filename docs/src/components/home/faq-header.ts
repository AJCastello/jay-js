import { Box, Section, Typography } from "@jay-js/ui";
import { intl } from "../../locales";

export function FaqHeader() {
  return Section({
    id: "faq",
    tag: "section",
    className: "container p-8 mx-auto xl:px-0 flex w-full flex-col mt-4 items-center justify-center text-center",
    children: [
      Box({
        className: "text-sm font-bold tracking-wider text-primary uppercase",
        children: intl("FAQ")
      }),
      Typography({
        className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
        children: intl("Frequently Asked Questions")
      }),
      Typography({
        className: "max-w-2xl py-4 text-lg leading-normal lg:text-xl xl:text-xl",
        children: intl("Answer  your customers possible questions here, it will increase the conversion rate as well as support or chat  requests.")
      })
    ]
  });
}