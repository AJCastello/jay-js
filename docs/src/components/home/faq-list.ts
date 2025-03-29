import { Section, Collapse, CollapseTitle, CollapseContent } from "@jay-js/ui";
import { intl } from "../../locales";

function FaqItem({ title, description }: { title: string, description: string }) {
  return Collapse({
    className: "bg-base-200 mt-4",
    variant: "collapse-arrow",
    tabIndex: 0,
    children: [
      CollapseTitle({
        className: "font-bold text-lg",
        children: title
      }),
      CollapseContent({
        children: description
      })
    ]
  })
}


export function FaqList() {

  const faqItems = [
    {
      title: intl("Is this template completely free to use?"),
      description: intl("Yes, this template is completely free to use. You can use it for your personal or commercial projects.")
    },
    {
      title: intl("What is your refund policy? "),
      description: intl("We do not offer refunds. If you have any issues with the template, please contact us and we will try to resolve the issue."),
    },
    {
      title: intl("Do you offer technical support? "),
      description: intl("We do not offer technical support for the free template. But you can contact us if you have any issues."),
    },
    {
      title: intl("Can I use it in a commercial project?"),
      description: intl("Yes, you can use it in your commercial projects."),
    }
  ]

  return Section({
    tag: "section",
    className: "container max-w-4xl p-2 mx-auto rounded-2xl",
    children: faqItems.map(FaqItem)
  });
}