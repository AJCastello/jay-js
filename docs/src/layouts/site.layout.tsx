import { Outlet } from "@jay-js/system";
import { Footer } from "../components/common/footer";
import { NavBar } from "../components/common/navbar";

export function SiteLayout() {
	return (
		<main>
			<NavBar />
			<Outlet />
			<Footer />
		</main>
	);
}
