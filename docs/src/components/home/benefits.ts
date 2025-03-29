import { Box, Section, Typography } from "@jay-js/ui";
import { intl } from "../../locales";

export function Benefits() {
  return Section({
    tag: "section",
    className: "container p-8 mx-auto xl:px-0 flex w-full flex-col mt-4 items-center justify-center text-center",
    children: [
      Box({
        className: "text-sm font-bold tracking-wider text-primary uppercase",
        children: intl("Nextly Benefits")
      }),
      Typography({
        className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
        children: intl("Why should you use this landing page")
      }),
      Typography({
        className: "max-w-2xl py-4 text-lg leading-normal lg:text-xl xl:text-xl",
        children: intl("Nextly is a free landing page & marketing website template for startups and indie projects. Its built with Next.js & TailwindCSS. And its completely open-source.")
      })
    ]
  });
}