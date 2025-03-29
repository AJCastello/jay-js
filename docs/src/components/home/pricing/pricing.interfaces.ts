
export interface IPeriod {
  name: string;
  key: "yearly" | "monthly";
}

type IPlanPriceYearly = {
  price: number;
  discount: number;
}

type IPlanPriceMonthly = {
  price: number;
}

export type IPlanItem = {
  name: string;
  active: boolean;
}

export interface IPlanPeriod {
  monthly: IPlanPriceMonthly;
  yearly: IPlanPriceYearly;
}

export interface IPlan {
  name: string;
  description: string;
  period: IPlanPeriod;
  items: Array<IPlanItem>;
  popular: boolean;
}