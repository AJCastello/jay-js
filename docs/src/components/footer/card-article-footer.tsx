import { navigate } from "@jay-js/system";
import type { TArticleFooter } from "../../types";
import { IconCaretLeftDuotone, IconCaretRightDuotone } from "../icons";

export type TCardArticleFooterProps = TArticleFooter & {
	directory: string;
};

const CARD_OPTIONS = {
	next: { icon: IconCaretRightDuotone, text: "Next", justify: "justify-end", translate: "translate-x-2" },
	previous: { icon: IconCaretLeftDuotone, text: "Previous", justify: "justify-start", translate: "-translate-x-2" },
};

export function CardArticleFooter(article: TCardArticleFooterProps) {
	if (!article.title) return <div />;

	const { position, title, description, directory } = article;

	function handleClick(e: Event) {
		e.preventDefault();
		navigate(`/docs/${directory}/${article.slug}`);
		window.scrollTo(0, 0);
	}

	const IconComponent = CARD_OPTIONS[position].icon;

	return (
		<a
			className={`no-underline border border-base-300 bg-base-200/50 flex flex-row items-center p-8 rounded-lg hover:border-primary transition-all duration-500 ease-in-out group ${CARD_OPTIONS[position].justify}`}
			href={`/docs/${directory}/${article.slug}`}
			onclick={handleClick}
		>
			{position === "previous" && (
				<IconComponent
					className={`text-primary text-3xl group-hover:${CARD_OPTIONS[position].translate} transition-all duration-500 ease-in-out`}
				/>
			)}
			<div className="mr-2">
				<p className="font-bold text-xs">{CARD_OPTIONS[position].text}</p>
				<p className="text-sm">{title}</p>
				<p className="text-sm">{description}</p>
			</div>
			{position === "next" && (
				<IconComponent
					className={`text-primary text-3xl group-hover:${CARD_OPTIONS[position].translate} transition-all duration-500 ease-in-out`}
				/>
			)}
		</a>
	);
}
