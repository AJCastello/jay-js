import { Box, Link, Section, Typography } from "@jay-js/ui";
import {
  FooterLogo,
  FooterNavItem,
  FooterLegalItem,
  FooterSocialItem
} from "./footer-items";
import {
  navigationItems,
  legalItems,
  socialItems
} from "../shared/menu-items";
import { intl } from "../../../locales";

export function Footer() {
  // Adicionando "My Account" apenas no footer
  const footerNavItems = [
    ...navigationItems,
    {
      label: intl("My Account"),
      href: "https://portal-rada.web.app/"
    }
  ];

  return Section({
    tag: "footer",
    className: "container p-8 mx-auto xl:px-0",
    children: [
      Box({
        className: "grid grid-cols-1 gap-10 pt-10 mx-auto mt-5 border-t border-base-300 lg:grid-cols-5",
        children: [
          // Logo e descrição
          Box({
            className: "lg:col-span-2",
            children: [
              Box({
                children: [FooterLogo()]
              }),
              Typography({
                className: "max-w-md mt-4",
                children: intl("Nextly is a free landing page & marketing website template for startups and indie projects. Its built with Next.js & TailwindCSS. And its completely open-source.")
              })
            ]
          }),

          // Links de navegação
          Box({
            children: Box({
              className: "flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0",
              children: footerNavItems.map(FooterNavItem)
            })
          }),

          // Links legais
          Box({
            children: Box({
              className: "flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0",
              children: legalItems.map(FooterLegalItem)
            })
          }),

          // Redes sociais
          Box({
            children: [
              Box({
                children: intl("Follow us")
              }),
              Box({
                className: "flex mt-5",
                children: socialItems.map(FooterSocialItem)
              })
            ]
          })
        ]
      }),

      // Copyright
      Box({
        className: "my-10 text-sm text-center opacity-50",
        children: [
          `Copyright © ${new Date().getFullYear()
          }. ${intl("by")} `,
          Link({
            href: "https://macrostudio.com.br/",
            target: "_blank",
            children: "MacroStudio"
          })
        ]
      })
    ]
  });
}