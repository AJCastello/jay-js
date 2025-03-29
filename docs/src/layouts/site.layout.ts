import { Section, Outlet } from "@jay-js/ui";
import { Footer } from "../components/common/footer";
import { NavBar } from "../components/common/navbar";
import { Widget } from "../components/common/widget";

export function SiteLayout() {
	return Section({
		tag: "main",
		children: [
			NavBar(),
			Outlet(),
			Footer(),
			Widget()
		]
	});
}