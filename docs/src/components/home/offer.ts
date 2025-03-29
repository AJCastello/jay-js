import { Img, Box, Typography, Section, Icon } from "@jay-js/ui";

import BenefitImage from "/assets/images/benefit-two.png";
import { intl } from "../../locales";

function OfferItem({ title, description }: { title: string, description: string }) {
  return Box({
    className: "flex items-start mt-8 space-x-3",
    children: [
      Box({
        className: "btn btn-square btn-primary",
        children: Icon({
          className: "text-2xl",
          icon: "ph-duotone ph-smiley"
        })
      }),
      Box({
        children: [
          Typography({
            className: "text-xl font-medium",
            children: title
          }),
          Typography({
            className: "mt-1",
            children: description
          })
        ]
      })
    ]
  });
}

export function Offer() {
  

  const offerItems = [
    {
      title: intl("Unlimited Orders"),
      description: "You can use this space to highlight your first benefit or a feature of your product."
    },
    {
      title: intl("24/7 Support"),
      description: "You can use this space to highlight your first benefit or a feature of your product."
    },
    {
      title: intl("Integration with WhatsApp"),
      description: "You can use this space to highlight your first benefit or a feature of your product."
    }

  ].map(({ title, description }) => {
    return {
      title,
      description
    };
  });

  return Section({
    tag: "section",
    className: "container p-8 mx-auto xl:px-0 flex flex-wrap mb-20 lg:gap-10 lg:flex-nowrap ",
    children: [
      Box({
        className: "flex items-center justify-center w-full lg:w-1/2 lg:order-1",
        children: [
          Box({
            children: [
              Img({
                loading: "lazy",
                width: 521,
                height: 482,
                decoding: "async",
                className: "object-cover",
                style: {
                  color: "transparent"
                },
                src: BenefitImage
              })
            ]
          })
        ]
      }),
      Box({
        className: "flex flex-wrap items-center w-full lg:w-1/2 ",
        children: [
          Box({
            children: [
              Box({
                className: "flex flex-col w-full mt-4",
                children: [
                  Typography({
                    className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight  lg:leading-tight lg:text-4xl ",
                    children: intl("Offer more benefits here")
                  }),
                  Typography({
                    className: "max-w-2xl py-4 text-lg leading-normal lg:text-xl xl:text-xl",
                    children: intl("You can use this same layout with a flip image to highlight your rest of the benefits of your product. It can also contain an image or Illustration as above section along with some bullet points.")
                  })
                ]
              }),
              Box({
                className: "w-full mt-5",
                children: offerItems.map(OfferItem)
              })
            ]
          })
        ]
      })
    ]
  });
}