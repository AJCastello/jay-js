import { PACKAGES } from "../../constants";
import { CardPackage } from "./card-package";

export function ExplorePackages() {
	return (
		<div className="mt-12">
			<p className="font-bold mb-8 italic">Explore Jay JS Packages:</p>
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{PACKAGES.map((pkg) => <CardPackage jayJsPackage={pkg} />)}
			</div>
		</div>
	);
}
