import { setLanguage } from "@jay-js/system";
import BrazilFlag from "/assets/images/br.svg";
import USFlag from "/assets/images/us.svg";
import { intl } from "../../locales";
import { Divider, Dropdown, DropdownContent, DropdownLabel } from "../ui";

interface Locale {
	name: string;
	code: string;
	flag: string;
}

export const locales: Array<Locale> = [
	{
		name: "Português",
		code: "pt-BR",
		flag: BrazilFlag,
	},
	{
		code: "en-US",
		name: "Inglês",
		flag: USFlag,
	},
];

function LocaleButton(locale: Locale) {
	return (
		<div
			className="btn btn-ghost p-3 flex flex-row gap-2 justify-start items-center text-left cursor-pointer rounded-md"
			onclick={() => setLanguage(locale.code)}
		>
			<div
				data-locale={`${locale.code}-light`}
				className="w-6 h-6 bg-transparent rounded-full overflow-hidden flex"
			>
				<img
					className="h-6 w-6 rounded-full object-cover"
					src={locale.flag}
					alt="flag icon"
				/>
			</div>
			<p className="grow text-sm font-bold">{locale.name}</p>
		</div>
	);
}

export function LocaleSelector() {
	return (
		<Dropdown position="dropdown-bottom" toEnd openOnHover>
			<DropdownLabel className="btn btn-ghost btn-circle btn-sm">
				<img
					className="h-8 w-8 rounded-full object-cover"
					src="" //locales.find((lang) => lang.code === intl("locale"), // FIX:
					alt="flag icon"
				/>
			</DropdownLabel>
			<DropdownContent className="menu p-4 gap-2 bg-base-100 rounded-box w-52 shadow-lg border border-solid border-base-200 z-10">
				<Divider className="text-sm my-1">
					{intl("Language")}
				</Divider>
				{...locales.map(LocaleButton)}
			</DropdownContent>
		</Dropdown>
	);
}
