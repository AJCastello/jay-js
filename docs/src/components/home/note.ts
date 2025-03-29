import { Box, Section, Icon } from "@jay-js/ui";
import { intl } from "../../locales";

export function Note() {
  return Section({
    tag: "section",
    className: "bg-base-200 my-8",
    children: [
      Box({
        className: "text-center container p-3.5 mx-auto",
        children: [
          Icon({
            icon: "ph-duotone ph-info",
            className: "text-primary mr-2"
          }),
          "Simples como você quer, poderoso como você precisa"
        ]
      })
    ]
  });
}