import { Box, Divider, Section, Typography } from "@jay-js/ui";

export function Numbers() {
  return Section({
    className: "container py-24 mx-auto flex items-center justify-evenly flex-col",
    children: [
      Typography({
        className: "text-sm font-bold tracking-wider text-primary uppercase",
        children: "Nossos números"
      }),
      Box({
        className: "w-full flex flex-wrap items-center justify-evenly mt-8",
        children: [

          Box({
            className: "text-center p-4",
            children: [
              Box({
                className: "text-5xl font-bold",
                children: "27"
              }),
              Box({
                className: "text-xl mt-2",
                children: "Estados"
              })
            ]
          }),
          Divider({
            orientation: "divider-horizontal",
            className: "mx-8"
          }),
          Box({
            className: "text-center p-4",
            children: [
              Box({
                className: "text-5xl font-bold",
                children: "1200+"
              }),
              Box({
                className: "text-xl mt-2",
                children: "Clientes fidelizados"
              })
            ]
          }),
          Divider({
            orientation: "divider-horizontal",
            className: "mx-8"
          }),
          Box({
            className: "text-center p-4",
            children: [
              Box({
                className: "text-5xl font-bold",
                children: "+1 Mi"
              }),
              Box({
                className: "text-xl mt-2",
                children: "1 milhão de pedidos/mês"
              })
            ]
          }),
          Divider({
            orientation: "divider-horizontal",
            className: "mx-8"
          }),
          Box({
            className: "text-center p-4",
            children: [
              Box({
                className: "text-5xl font-bold",
                children: "30%"
              }),
              Box({
                className: "text-xl mt-2",
                children: "Até 30% de economia"
              })
            ]
          })
        ]
      })
    ]
  })
}