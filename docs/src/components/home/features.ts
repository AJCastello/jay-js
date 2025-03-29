import { Box, Icon, Section, Typography } from "@jay-js/ui";

export function Features() {
  const featuresList = [
    {
      title: "Automações e gatilhos",
      icon: "ph-duotone ph-gear"
    },
    {
      title: "Gestão de clientes",
      icon: "ph-duotone ph-users"
    },
    {
      title: "Atendente virtual",
      icon: "ph-duotone ph-robot"
    },
    {
      title: "Gestão de pedidos",
      icon: "ph-duotone ph-clipboard"
    },
    {
      title: "Gestor de entregas",
      icon: "ph-duotone ph-truck"
    },
    {
      title: "Campanhas de marketing",
      icon: "ph-duotone ph-megaphone"
    },
    {
      title: "Múltiplos catálogos",
      icon: "ph-duotone ph-books"
    },
    {
      title: "Integrações",
      icon: "ph-duotone ph-puzzle-piece"
    },
    {
      title: "Pagamento online",
      icon: "ph-duotone ph-credit-card"
    },
    {
      title: "Fluxo de caixa",
      icon: "ph-duotone ph-coins"
    },
    {
      title: "Controle financeiro",
      icon: "ph-duotone ph-calculator"
    },
    {
      title: "Relatórios e estatísticas",
      icon: "ph-duotone ph-chart-bar"
    }
  ]

  return Section({
    tag: "section",
    className: "container py-28 mx-auto flex w-full flex-col items-center justify-center text-center",
    children: [
      Box({
        className: "text-sm font-bold tracking-wider text-primary uppercase",
        children: "Nossas Soluções"
      }),
      Typography({
        className: "max-w-2xl mt-3 text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
        children: "Conheça algumas das tecnologias que oferecemos"
      }),
      Box({
        className: "grid grid-cols-4 w-full mt-8 gap-4",
        children: featuresList.map(({ title, icon }) => {
          return Box({
            className: "border border-base-300/80 rounded-lg shadow-lg w-full p-4 flex flex-row items-center justify-start gap-2",
            children: [
              Box({
                className: "relative inline-flex shrink-0 items-center justify-center h-12 w-12 rounded-xl bg-primary/80 text-neutral-content",
                children: Icon({
                  className: "text-2xl",
                  icon: icon
                })
              }),
              Typography({
                className: "font-alt font-normal leading-normal leading-normal",
                children: title
              })
            ]
          })
        })
      })
    ]
  });
}


// Automações e gatilhos
// Gestão de clientes
// Atendente virtual
// Gestão de pedidos
// Gestor de entregas
// Campanhas de marketing
// Multiplos catálogos
// Integrações
// Pagamento online
// Fluxo de caixa
// Controle financeiro
// Relatórios e estatísticas












// Box({
//   className: "text-sm font-bold rounded-md border border-base-300/80 ",
//   children: [
//     Icon({
//       icon: "ph-duotone ph-smiley",
//       className: "text-primary mb-2"
//     }),
//     Typography({
//       className: "text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
//       children: "O que você precisa saber sobre o JayJS"
//     }),
//   ]
// })