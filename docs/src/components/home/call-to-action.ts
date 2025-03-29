import { Typography, Box, Link, Section } from "@jay-js/ui";
import { intl } from "../../locales";

export function CallToAction() {
  return Section({
    tag: "section",
    className: "container p-8 mx-auto",
    children: [
      Box({
        className: "flex flex-wrap items-center justify-between w-full max-w-4xl gap-5 mx-auto text-base-content bg-primary px-7 py-7 lg:px-12 lg:py-12 lg:flex-nowrap rounded-xl",
        children: [
          Box({
            className: "flex-grow text-center lg:text-left text-neutral-content",
            children: [
              Typography({
                className: "text-2xl font-medium lg:text-3xl",
                children: intl("Ready to try-out this template?")
              }),
              Typography({
                className: "mt-2 font-medium text-opacity-90 lg:text-xl",
                children: intl("Don't let your visitors see a poor landing.")
              })
            ]
          }),
          Box({
            className: "flex-shrink-0 w-full text-center lg:w-auto",
            children: [
              Link({
                href: "https://github.com/web3templates",
                target: "_blank",
                rel: "noopener",
                className: "inline-block py-3 mx-auto text-lg font-medium text-center text-primary bg-white rounded-md px-7 no-underline",
                children: intl("Download for Free")
              })
            ]
          })
        ]
      })
    ]
  });
}