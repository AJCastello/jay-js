import { intl } from "../../../locales";

export interface MenuItem {
  label: string;
  href: string;
  scrollTo?: string;
}

export const navigationItems: MenuItem[] = [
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

export const legalItems: MenuItem[] = [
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

export const socialItems = [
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