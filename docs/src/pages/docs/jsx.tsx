import { Outlet } from "@jay-js/system";
import { SystemSideMenu } from "../../components/aside/system-side-menu";

import "../../utils/set-nav-style";

export function Jsx() {
	return (
		<div>
			<div className="reading-progress" />
			<div className="flex flex-row justify-between">
				<SystemSideMenu />
				<Outlet />
			</div>
		</div>
	);
}
