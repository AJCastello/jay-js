import { State } from "@jay-js/system";
import { Box, Typography, Section } from "@jay-js/ui";
import { PlanCard } from "./plan-card";
import { IPeriod, IPlan } from "./pricing.interfaces";
import { intl } from "../../../locales";

export const periodState = State<"yearly" | "monthly">("yearly");

function PeriodButton(period: IPeriod) {
  return Box({
    className: "period-item cursor-pointer text-content px-4 py-2 select-none transition-colors duration-300 ease-in-out",
    children: period.name,
    dataset: {
      period: period.key
    },
    onclick: (e) => {
      const element = e.target as HTMLDivElement;
      updateActivePeriod(element);
      periodState.set(period.key);
    }
  });
}

export function Pricing() {
  const periodList: Array<IPeriod> = [
    {
      name: intl("Monthly"),
      key: "monthly"
    },
    {
      name: intl("Yearly"),
      key: "yearly"
    }
  ];

  const plansList: Array<IPlan> = [
    {
      name: intl("Basic"),
      description: intl("Perfect for those who are starting out"),
      period: {
        monthly: {
          price: 10
        },
        yearly: {
          price: 10,
          discount: 10
        }
      },
      items: [
        {
          name: intl("Unlimited Orders"),
          active: true
        },
        {
          name: intl("24/7 Support"),
          active: false
        },
        {
          name: intl("Integration with WhatsApp"),
          active: false
        },
      ],
      popular: false
    },
    {
      name: intl("Professional"),
      description: intl("The most popular plan among SMEs"),
      period: {
        monthly: {
          price: 10
        },
        yearly: {
          price: 10,
          discount: 10
        }
      },
      items: [
        {
          name: intl("Unlimited Orders"),
          active: true
        },
        {
          name: intl("24/7 Support"),
          active: true
        },
        {
          name: intl("Integration with WhatsApp"),
          active: false
        },
      ],
      popular: true
    },
    {
      name: intl("Premium"),
      description: intl("For businesses that demand the best"),
      period: {
        monthly: {
          price: 10
        },
        yearly: {
          price: 10,
          discount: 10
        }
      },
      items: [
        {
          name: intl("Unlimited Orders"),
          active: true
        },
        {
          name: intl("24/7 Support"),
          active: true
        },
        {
          name: intl("Integration with WhatsApp"),
          active: true
        },
      ],
      popular: false
    }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    const activePeriod = document.querySelector<HTMLDivElement>("[data-period='yearly']");
    if (activePeriod) {
      updateActivePeriod(activePeriod);
    }
  });

  return Section({
    id: "pricing",
    tag: "section",
    className: "container p-8 mx-auto xl:px-0 flex w-full flex-col mt-4 items-center justify-center text-center",
    children: [
      Box({
        className: "text-sm font-bold tracking-wider text-primary uppercase mb-4",
        children: intl("Pricing")
      }),
      Box({
        id: "periodSelector",
        className: "relative inline-flex mx-auto rounded-md p-1 ring-1 ring-base-300 ring-offset-2 ring-offset-base-100",
        children: [
          Box({
            className: "relative flex items-center justify-between z-20 gap-2",
            children: periodList.map(PeriodButton)
          }),
          Box({
            id: "activePeriod",
            className: "absolute top-1/2 transform -translate-y-1/2 transition-all duration-300 ease-in-out bg-primary rounded-md h-10 z-10"
          })
        ]
      }),
      Typography({
        className: "max-w-2xl py-4 text-lg leading-normal lg:text-xl xl:text-xl",
        children: intl("Choose the plan that best suits your needs")
      }),
      Box({
        className: "mt-12 w-full flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:space-x-4",
        children: plansList.map(PlanCard)
      })
    ]
  });
}

function updateActivePeriod(element: HTMLDivElement) {
  const activePeriod = document.querySelector<HTMLDivElement>("#activePeriod");
  const periodSelector = document.querySelector<HTMLDivElement>("#periodSelector");

  const rect = element.getBoundingClientRect();

  if (periodSelector) {
    const parentRect = periodSelector.getBoundingClientRect() as DOMRect;

    if (activePeriod) {
      activePeriod.style.left = (rect.left - parentRect.left) + "px";
      activePeriod.style.width = rect.width + "px";
    }

    periodSelector.querySelectorAll(".period-item").forEach((item) => {
      item.classList.remove("text-neutral-content");
    });

    element.classList.add("text-neutral-content");
  }
}