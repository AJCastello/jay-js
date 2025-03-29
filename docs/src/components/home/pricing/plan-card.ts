import { Badge, Box, Icon, Link, Typography } from "@jay-js/ui";
import { periodState } from "./pricing";
import { IPlan, IPlanPeriod } from "./pricing.interfaces";
import { PlanItem } from "./plan-item";
import { currencyFormat } from "../../../utils/currency-format";
import { intl } from "../../../locales";

export function PlanCard(plan: IPlan) {

  const priceContainer = Box({
    className: "flex flex-col justify-center items-center my-8"
  });

  periodState.sub(plan.name, (period: keyof IPlanPeriod) => {

    if (period === "yearly") {
      const periodData = plan.period[period];
      priceContainer.innerHTML = "";
      priceContainer.append(
        Box({
          className: "flex justify-center items-baseline",
          children: [
            Typography({
              tag: "span",
              className: "opacity-80 mr-2 text-xl font-medium text-base-content",
              children: "USD"
            }),
            Typography({
              tag: "span",
              className: "text-5xl font-semibold text-accent-content",
              children: "00", //currencyFormat((periodData.price - (periodData.price * periodData.discount / 100)) / 12, true)
            }),
            Typography({
              tag: "span",
              className: "opacity-50 ml-2",
              children: `/${intl("Monthly").toLowerCase()} *`
            })
          ]
        }),
        Badge({
          color: "badge-warning",
          className: "mt-4 text-base font-bold",
          children: `${periodData.discount}% OFF`
        }),
        Box({
          className: "flex justify-center items-baseline mt-6",
          children: [
            Typography({
              tag: "span",
              className: "text-base font-light text-base-content opacity-70 line-through ml-2",
              children: "00",// currencyFormat(periodData.price)
            }),
            Typography({
              tag: "span",
              className: "ml-2 font-semibold",
              children: "00", // currencyFormat(periodData.price - (periodData.price * periodData.discount / 100))
            })
          ]
        }),
        Typography({
          tag: "span",
          className: "text-base font-light text-base-content opacity-70 ml-2",
          children: "00",//`${intl("Save")} ${currencyFormat(periodData.price - (periodData.price - (periodData.price * periodData.discount / 100)))}`
        }),
        Typography({
          tag: "span",
          className: "text-base font-medium text-base-content opacity-70 ml-2",
          children: intl("* Equivalent to")
        })
      );
    } else {
      priceContainer.innerHTML = "";
      priceContainer.append(      
        Box({
          className: "flex justify-center items-baseline",
          children: [
            Typography({
              tag: "span",
              className: "opacity-80 mr-2 text-xl font-medium text-base-content",
              children: "USD"
            }),
            Typography({
              tag: "span",
              className: "text-5xl font-semibold text-accent-content",
              children: "00",//currencyFormat(plan.period[period].price, true)
            }),
            Typography({
              tag: "span",
              className: "opacity-50 ml-2",
              children: `/${intl("Monthly").toLowerCase()}`
            })
          ]
        })
      );
    }
  }, true);

  return Box({
    className: `relative flex flex-col p-6 mx-auto w-1/3 m-w-1/3 text-center bg-base-200 rounded-2xl border ${plan.popular ? "border-primary border-opacity-60" : "border-base-200"} xl:p-8`,
    children: [
      (
        plan.popular ? Box({
          className: "absolute inset-x-0 top-0 flex justify-center -mt-3",
          children: Typography({
            tag: "span",
            className: "inline-block px-3 py-1 text-xs font-medium tracking-wider text-white rounded bg-primary",
            children: intl("Popular")
          })
        }) : ""
      ),
      Typography({
        className: "mb-4 text-2xl font-semibold text-accent-content",
        children: plan.name
      }),
      Typography({
        className: "font-light sm:text-lg opacity-70",
        children: plan.description
      }),
      priceContainer,
      Box({
        role: "list",
        className: "mb-8 space-y-4 text-left",
        children: plan.items.map(PlanItem)
      }),
      Link({
        href: "#",
        className: "btn btn-primary btn-block no-underline",
        children: [
          Icon({ icon: "ph-duotone ph-shopping-cart", className: "mr-2" }),
          intl("Choose this plan")
        ]
      })
    ]
  });
}