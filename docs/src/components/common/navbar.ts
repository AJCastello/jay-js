import { Typography, Link, Box, Section } from "@jay-js/ui";

import { LocaleSelector } from "./locale-selector";
import { DarkModeToggle } from "./dark-mode";

import { Navigate } from "@jay-js/system";
import { Logo } from "./logo";
import { intl } from "../../locales";

interface IMenuItem {
  label: string,
  href: string,
  scrollTo?: string
}

function MenuItem({ label, href, scrollTo }: IMenuItem) {
  return Link({
    className: "font-medium btn btn-ghost no-underline hover:text-primary hover:bg-transparent",
    href: href,
    children: label,
    onclick: (e) => {
      const url = location.pathname;
      if (scrollTo) {
        e.preventDefault();
        if (url !== "/") {
          Navigate(`/${scrollTo || ""}`);
          return;
        }

        const target = document.querySelector(scrollTo);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      if (!href.startsWith("http")) {
        e.preventDefault();
        Navigate(href);
      }
    }
  });
}

export function NavBar() {
  const menuItems: Array<IMenuItem> = [
    {
      label: intl("Start FREE"),
      href: "https://portal-rada.web.app/"
    },
    {
      label: intl("How it works"),
      href: "/#features",
      scrollTo: "#features"
    },
    {
      label: intl("Pricing"),
      href: "/#pricing",
      scrollTo: "#pricing"
    },
    {
      label: intl("Support"),
      href: "/suporte"
    },
    {
      label: intl("FAQ"),
      href: "/#faq",
      scrollTo: "#faq"
    }
  ];

  return Section({
    tag: "nav",
    className: "w-full container relative flex flex-wrap items-center justify-between p-8 mx-auto lg:justify-between xl:px-0",
    children: [
      Box({
        className: "flex flex-wrap items-center justify-between w-full lg:w-auto",
        children: [
          Link({
            href: "/",
            className: "no-underline",
            children: [
              Typography({
                className: "flex items-center space-x-2 text-xl",
                children: [
                  Logo("w-12"),
                  Typography({
                    children: "Sistemas"
                  })
                ]
              })
            ]
          })
        ]
      }),
      Box({
        className: "hidden text-center md:flex grow items-center justify-center",
        children: menuItems.map((item) => MenuItem(item))
      }),
      Box({
        className: "hidden mr-3 space-x-4 lg:flex nav__item",
        children: [
          LocaleSelector(),
          DarkModeToggle(),
          Link({
            className: "btn btn-primary no-underline",
            href: "https://portal-rada.web.app/",
            children: intl("My Account")
          })
        ]
      })
    ]
  });
}