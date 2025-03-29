import { Box, Icon, Section, Typography } from "@jay-js/ui";
import { intl } from "../../locales";

const styles = {
  card: [
    "p-6",
    "m-4",
    "flex",
    "flex-col",
    "items-center",
    "justify-center",
    "w-full",
    "max-w-xs",
    "border",
    "border-base-300/80",
    "rounded-lg",
    "shadow-lg",
    "transition",
    "duration-500",
    "ease-in-out",
    "transform",
    "hover:border-primary/80",
    "hover:scale-105"

  ].join(" ")
}

export function ForWho() {
  return Section({
    tag: "section",
    className: "container py-24 mx-auto flex w-full flex-col items-center justify-center text-center",
    children: [
      Box({
        children: [
          Box({
            className: "text-sm font-bold text-primary uppercase",
            children: "Para quem?"
          }),
          Typography({
            className: "max-w-2xl mt-3 text-3xl font-bold",
            children: "Gestão para seu negócio com infinitas possibilidades"
          }),
          Typography({
            className: "max-w-2xl py-4 text-base",
            children: "Seja no ramo da alimentação e gastronomia, acelerando e automatizando processos, marcando presença com uma loja virtual de alta conversão, ou aumentando sua produtividade na prestação de serviços. Temos as soluções ideais para elevar sua gestão ao próximo nível."
          })
        ]
      }),
      Box({
        className: "flex flex-wrap items-center justify-center w-full mt-8",
        children: [
          Box({
            className: styles.card,
            children: [
              Icon({
                icon: "ph-duotone ph-hamburger",
                className: "text-primary text-4xl mb-4"
              }),
              Typography({
                className: "text-xl",
                children: "Alimentação"
              }),
            ]
          }),
          Box({
            className: styles.card,
            children: [
              Icon({
                icon: "ph-duotone ph-t-shirt",
                className: "text-primary text-4xl mb-4"
              }),
              Typography({
                className: "text-xl",
                children: "Loja virtual"
              }),
            ]
          }),
          Box({
            className: styles.card,
            children: [
              Icon({
                icon: "ph-duotone ph-wrench",
                className: "text-primary text-4xl mb-4"
              }),
              Typography({
                className: "text-xl",
                children: "Serviços"
              }),
            ]
          }),

        ]
      })
    ]
  });
}