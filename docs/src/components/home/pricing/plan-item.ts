import { Box, Icon, Typography } from "@jay-js/ui";
import { IPlanItem } from "./pricing.interfaces";

export function PlanItem(item: IPlanItem) {
  return Box({
    role: "listitem",
    className: "flex items-center",
    children: [
      Icon({ icon: item.active ? "ph-duotone ph-check-fat text-primary" : "ph-bold ph-x opacity-40 text-error", className: "mr-2" }),
      Typography({
        children: item.name
      })
    ]
  });
}