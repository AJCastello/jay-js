import { Box, Typography, Img } from "@jay-js/ui";

import UserProfile from "/assets/images/user1.jpg";
import { intl } from "../../locales";

type ITestimonialItemMessage = string | HTMLElement | Node | DocumentFragment | (string | HTMLElement | Node)[] | undefined;

interface ITestimonialItem {
  name: string;
  message: ITestimonialItemMessage;
  role: string;
  avatar: string;
}

function CardTestimonial(testimonial: ITestimonialItem, index: number) {
  return Box({
    className: (index === 0 ? "lg:col-span-2 xl:col-auto" : ""),
    children: Box({
      className: "flex flex-col justify-between w-full h-full bg-base-200 px-14 rounded-2xl py-14",
      children: [
        Typography({
          className: "text-2xl leading-normal ",
          children: testimonial.message
        }),
        Box({
          className: "flex items-center mt-8 space-x-3",
          children: [
            Box({
              className: "flex-shrink-0 overflow-hidden rounded-full w-14 h-14",
              children: [
                Img({
                  alt: "avatar",
                  loading: "lazy",
                  width: 40,
                  height: 40,
                  decoding: "async",
                  src: testimonial.avatar
                })
              ]
            }),
            Box({
              children: [
                Typography({
                  className: "text-lg font-medium",
                  children: testimonial.name
                }),
                Typography({
                  children: testimonial.role
                })
              ]
            })
          ]
        })
      ]
    })
  });
}

function getTextHighlight(text: string): ITestimonialItemMessage {
  const words = text.split(" ");
  const highlight = words.find((word) => {
    if (word.startsWith("[") && word.endsWith("]")) {
      return word;
    }
  });

  if (highlight) {
    const highlightElement = Typography({
      tag: "span",
      className: "mx-2 bg-primary rounded-md ring-primary ring-4",
      children: highlight.replace("[", "").replace("]", "")
    });

    const delimiterStartIndex = words.findIndex((word) => word.startsWith("["));
    const delimiterEndIndex = words.findIndex((word) => word.endsWith("]"));
    const startText = words.slice(0, delimiterStartIndex).join(" ");
    const endText = words.slice(delimiterEndIndex + 1).join(" ");

    return [
      startText,
      highlightElement,
      endText
    ];
  }
  return text;
}

export function TestimonialsList() {
  
  const testimonialItems: Array<ITestimonialItem> = [
    {
      message: "I have been using this platform for a while now and I have to say that I am impressed. The customer support is top-notch and the platform is very easy to use. I highly recommend it to anyone looking for a reliable platform to manage their business.",
      name: "John Doe",
      role: "CEO",
      avatar: UserProfile
    },
    {
      message: "I have been using this platform for a while now and I have to say that I am impressed. The customer support is top-notch and the platform is very easy to use. I highly recommend it to anyone looking for a reliable platform to manage their business.",
      name: "John Doe",
      role: "CEO",
      avatar: UserProfile
    },
    {
      message: "I have been using this platform for a while now and I have to say that I am impressed. The customer support is top-notch and the platform is very easy to use. I highly recommend it to anyone looking for a reliable platform to manage their business.",
      name: "John Doe",
      role: "CEO",
      avatar: UserProfile
    }
  ].map(({ message, name, role }) => {
    return {
      message: getTextHighlight(message),
      name,
      role,
      avatar: UserProfile
    };
  });

  return Box({
    className: "container p-8 mx-auto xl:px-0 ",
    children: [
      Box({
        className: "grid gap-10 lg:grid-cols-2 xl:grid-cols-3",
        children: testimonialItems.map(CardTestimonial)
      })
    ]
  });
}