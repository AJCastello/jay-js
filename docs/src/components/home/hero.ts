import { Typography, Link, Box, Img, Section } from "@jay-js/ui";

import HeroImage from "/assets/images/mockup-app.png";
import { intl } from "../../locales";

export function Hero() {
  return Section({
    tag: "section",
    className: "container py-24 mx-auto flex flex-wrap",
    children: [
      Box({
        className: "flex items-center w-full md:w-1/3",
        children: [
          Box({
            className: "max-w-2xl mb-8",
            children: [
              Typography({
                className: "text-4xl font-bold",
                children: intl("Welcome")
              }),
              Typography({
                className: "py-5 text-lg",
                children: intl("Sell more with WEB delivery app. Streamline your orders with your own App and WhatsApp. For any business model, without intermediaries and without commission. Check it out!")
              }),
              Box({
                className: "flex flex-col items-start space-y-3 sm:space-x-4 sm:space-y-0 sm:items-center sm:flex-row",
                children: [
                  Link({
                    target: "_blank",
                    href: "https://portal-rada.web.app/",
                    className: "btn btn-primary no-underline btn-md",
                    children: intl("Start FREE"),
                  })
                ]
              })
            ]
          })
        ]
      }),
      Box({
        className: "flex items-center justify-center w-full md:w-2/3",
        children: Img({
          alt: "Mockup do aplicativo Rada",
          loading: "eager",
          decoding: "async",
          className: "object-cover ml-4",
          style: {
            color: "transparent"
          },
          src: HeroImage
        })
      })
    ]
  });
}