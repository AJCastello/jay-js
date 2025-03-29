import { Box, Section, Typography } from "@jay-js/ui";

export function Pricing() {
  return Section({
    id: "pricing",
    tag: "section",
    className: "container mx-auto flex items-center justify-center flex-row gap-2 py-24",
    children: [
      Typography({
        className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
        children: "Conheça algumas das tecnologias que oferecemos"
      }),
      Box({
        className: "container mx-auto flex items-center justify-center flex-row gap-2",
        children: [
          Box({
            className: "w-full w-3/4 bg-base-200",
            children: [

            ]
          }),
          Box({
            className: "w-full w-1/4 bg-base-200",
            children: "Hello"
          })
        ]
      })
    ]
  })
}