import { Box, Section } from "@jay-js/ui";

export function Video() {
  return Section({
    tag: "section",
    className: "container p-8 mx-auto xl:px-0 ",
    children: [
      Box({
        className: "w-full max-w-4xl mx-auto overflow-hidden lg:mb-20 rounded-2xl bg-gradient-to-tr from-primary to-secondary",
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
  });
}