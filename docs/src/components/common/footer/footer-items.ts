import { Link, Img, Typography, Box, Icon } from "@jay-js/ui";
import { NavigationLink } from "../shared/navigation-link";
import { MenuItem } from "../shared/menu-items";
import Logo from "/assets/images/logo.svg";
import { intl } from "../../../locales";

export function FooterLogo() {
  return Link({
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
  });
}

export function FooterNavItem(item: MenuItem) {
  return NavigationLink({
    ...item,
    className: "w-full px-4 py-2 rounded-md focus:outline-none"
  });
}

export function FooterLegalItem({ label, href }: MenuItem) {
  return Link({
    className: "w-full px-4 py-2 rounded-md focus:outline-none no-underline",
    href: href,
    onclick: (e) => {
      e.preventDefault();
      // Usar NavigationLink aqui também seria mais consistente
      Navigate(href);
    },
    children: label
  });
}

export function FooterSocialItem({ label, href, icon }: { label: string, href: string, icon: string }) {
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

// O import de Navigate é usado no FooterLegalItem
import { Navigate } from "@jay-js/system";