import { Box, Section, Typography } from "@jay-js/ui";
import { intl } from "../../locales";

export function Watch() {
  return Section({
    id: "features",
    tag: "section",
    className: "bg-primary bg-gradient-to-tr from-primary to-secondary ",
    children: [
      Box({
        className: "container mx-auto flex flex-col items-center justify-center text-center py-24",
        children: [
          Box({
            className: "text-sm font-bold text-neutral-content uppercase",
            children: intl("Watch a video")
          }),
          Typography({
            className: "max-w-2xl mt-3 text-3xl font-bold text-base-content",
            children: intl("Learn how to fullfil your needs")
          }),
          Typography({
            className: "max-w-2xl py-3 text-base-content",
            children: intl("This section is to highlight a promo or demo video of your product. Analysts says a landing page with video has 3% more conversion rate. So, don't forget to add one. Just like this.")
          }),
          Box({
            className: "w-full max-w-4xl mx-auto overflow-hidden rounded-2xl bg-gradient-to-tr from-primary to-secondary mt-14 shadow-lg",
            children: [
              Box({
                className: "relative w-full",
                style: {
                  paddingTop: "56.25%"
                },
                children: [
                  Box({
                    innerHTML: "<iframe class=\"absolute top-0 left-0 w-full h-full\" src=\"https://www.youtube.com/embed/qGWBqjj5jak\" title=\"YouTube video player\" frameborder=\"0\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share\" allowfullscreen=\"\"></iframe>",
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}