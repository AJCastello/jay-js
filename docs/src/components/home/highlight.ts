import { Img, Box, Typography, Section, Icon } from "@jay-js/ui";

import BenefitImage from "/assets/images/benefit-one.png";
import { intl } from "../../locales";


function HighlightItem({ title, description }: { title: string, description: string }) {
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



export function Highlight() {

  const highlightItems = [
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
        className: "flex items-center justify-center w-full lg:w-1/2 ",
        children: [
          Box({
            children: [
              Img({
                alt: "Benefits",
                loading: "lazy",
                decoding: "async",
                dataset: {
                  nimg: "1"
                },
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
                    className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
                    children: intl("Highlight your benefits")
                  }),
                  Typography({
                    className: "max-w-2xl py-4 text-lg leading-normal lg:text-xl xl:text-xl",
                    children: intl("You can use this space to highlight your first benefit or a feature of your product. It can also contain an image or Illustration like in the example along with some bullet points.")
                  })
                ]
              }),
              Box({
                className: "w-full mt-5",
                children: highlightItems.map(HighlightItem)
              })
            ]
          })
        ]
      })
    ]
  });
}