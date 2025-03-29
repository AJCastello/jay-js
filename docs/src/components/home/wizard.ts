import { Img, Box, Typography, Section, Icon, Steps, StepItem } from "@jay-js/ui";

import WizardImage from "/assets/images/wizard.svg";
import { intl } from "../../locales";


function WizardItem({ title, description }: { title: string, description: string }) {
  return Box({
    className: "flex items-start mt-8 space-x-3",
    children: [
      Box({
        className: "btn btn-square btn-primary",
        children: Icon({
          className: "text-2xl",
          icon: "ph-duotone ph-smiley"
        })
      }),
      Box({
        children: [
          Typography({
            className: "text-xl font-medium",
            children: title
          }),
          Typography({
            className: "mt-1",
            children: description
          })
        ]
      })
    ]
  });
}



export function Wizard() {


  const wizardItems = [
    {
      title: "Crie sua conta",
      description: "Rápido e fácil com apenas um clique"
    },
    {
      title: "Configure sua loja",
      description: "Horários, formas de pagamento, taxas e outros"
    },
    {
      title: "Cadastre seus produtos",
      description: "Adicione seus produtos e estoque"
    },
    {
      title: "Comece a vender",
      description: "Divulgue e aumente suas vendas"
    }
  ].map(({ title, description }) => {
    return {
      title,
      description
    };
  });

  const wizardStepsItems = [
    {
      title: "Crie sua conta",
      description: "Rápido e fácil com apenas um clique"
    },
    {
      title: "Configure sua loja",
      description: "Horários, formas de pagamento, taxas e outros"
    },
    {
      title: "Cadastre seus produtos",
      description: "Adicione seus produtos e estoque"
    },
    {
      title: "Comece a vender",
      description: "Divulgue e aumente suas vendas"
    }
  ]

  return Section({
    tag: "section",
    className: "bg-base-200/50 py-24",
    children: [
      Box({
        className: "container mx-auto flex flex-wrap items-center justify-center",
        children: [
          Box({
            className: "flex items-center justify-center w-full lg:w-1/2 ",
            children: Img({
              alt: "Wizard",
              loading: "lazy",
              src: WizardImage
            })
          }),
          Box({
            className: "flex flex-wrap items-center w-full lg:w-1/2 ",
            children: [
              Box({
                children: [
                  Box({
                    className: "flex flex-col w-full",
                    children: [
                      Typography({
                        className: "max-w-2xl text-3xl font-bold leading-snug tracking-tight lg:leading-tight lg:text-4xl",
                        children: "Comece a vender em 4 passos"
                      })
                    ]
                  }),
                  Steps({
                    orientation: "steps-vertical",
                    children: wizardStepsItems.map(({ title, description }) => {
                      return StepItem({
                        color: "step-primary",
                        children: Box({
                          className: "flex flex-col justify-start text-left ml-4 my-6",
                          children: [
                            Typography({
                              className: "font-bold uppercase",
                              children: title
                            }),
                            Typography({
                              children: description
                            })
                          ]
                        })
                      })
                    })
                  })
                ]
              })
            ]
          })
        ]
      })

    ]
  });
}