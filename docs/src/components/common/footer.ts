import { Navigate } from "@jay-js/system";
import { Img, Typography, Link, Box, Section, Icon } from "@jay-js/ui";

import Logo from "/assets/images/logo.svg";
import { intl } from "../../locales";

interface IMenuItem {
  label: string,
  href: string,
  scrollTo?: string
}

function MenuItem({ label, href, scrollTo }: IMenuItem) {
  return Link({
    className: "w-full px-4 py-2 rounded-md focus:outline-none no-underline",
    children: label,
    href: href,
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

function LegalItems({ label, href }: { label: string, href: string }) {
  return Link({
    className: "w-full px-4 py-2 rounded-md focus:outline-none no-underline",
    href: href,
    onclick: (e) => {
      e.preventDefault();
      Navigate(href);
    },
    children: label
  });
}

function SocialItem({ label, href, icon }: { label: string, href: string, icon: string }) {
  return Link({
    href: href,
    target: "_blank",
    rel: "noopener",
    role: "button",
    className: "btn btn-circle btn-ghost no-underline",
    children: Icon({
      className: "text-2xl",
      icon: icon
    })
  });
}

export function Footer() {

  const socialItems = [
    {
      label: "Twitter",
      href: "https://twitter.com/",
      icon: "ph-duotone ph-twitter-logo"
    },
    {
      label: "Facebook",
      href: "https://facebook.com/",
      icon: "ph-duotone ph-facebook-logo"
    },
    {
      label: "Instagram",
      href: "https://instagram.com/",
      icon: "ph-duotone ph-instagram-logo"
    },
    {
      label: "Linkedin",
      href: "https://linkedin.com/",
      icon: "ph-duotone ph-linkedin-logo"
    }
  ];


  const navItems: Array<IMenuItem> = [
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
    },
    {
      label: intl("My Account"),
      href: "https://portal-rada.web.app/"
    }
  ];

  const legalItems = [
    {
      label: intl("Terms of Use"),
      href: "/termos"
    },
    {
      label: intl("Privacy Policy"),
      href: "/privacidade"
    },
    {
      label: intl("Cookie Policy"),
      href: "/cookies"
    }
  ];

  return Section({
    tag: "footer",
    className: "container p-8 mx-auto xl:px-0",
    children: [
      Box({
        className: "grid grid-cols-1 gap-10 pt-10 mx-auto mt-5 border-t border-base-300 lg:grid-cols-5",
        children: [
          Box({
            className: "lg:col-span-2",
            children: [
              Box({
                children: [
                  Link({
                    className: "flex items-center space-x-2 text-2xl font-medium no-underline",
                    href: "/",
                    children: [
                      Img({
                        loading: "lazy",
                        decoding: "async",
                        className: "w-8 h-8",
                        alt: "Logo Rada",
                        style: {
                          color: "transparent"
                        },
                        src: Logo
                      }),
                      Typography({
                        children: "Rada"
                      })
                    ]
                  })
                ]
              }),
              Typography({
                className: "max-w-md mt-4",
                children: intl("Nextly is a free landing page & marketing website template for startups and indie projects. Its built with Next.js & TailwindCSS. And its completely open-source.")
              })
            ]
          }),
          Box({
            children: Box({
              className: "flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0",
              children: navItems.map(MenuItem)
            })
          }),
          Box({
            children: Box({
              className: "flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0",
              children: legalItems.map(LegalItems)
            })
          }),
          Box({
            children: [
              Box({
                children: intl("Follow us")
              }),
              Box({
                className: "flex mt-5",
                children: socialItems.map(SocialItem)
              })
            ]
          })
        ]
      }),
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