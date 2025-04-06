import { Navigate } from "@jay-js/system";
import { Link } from "@jay-js/ui";
import { MenuItem } from "./menu-items";

export function NavigationLink({ label, href, scrollTo, className = "" }: MenuItem & { className?: string }) {
  return Link({
    className: `no-underline ${className}`,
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