import type { IJayJSPackage } from "../../types";
import { Card, CardActions, CardBody, CardTitle, Kbd } from "../ui";

export function CardPackage({jayJsPackage}: {jayJsPackage: IJayJSPackage}) {
	return (
		<Card className="w-full hover:shadow-xl hover:scale-105 transition-all duration-500 ease-in-out cursor-pointer bg-base-200/50 border border-base-300 hover:border-primary/50">
			<a href={jayJsPackage.url} className="no-underline">
				<CardBody>
					<CardTitle className="text-lg font-bold text-primary">
						{jayJsPackage.name}
					</CardTitle>
					<p>{jayJsPackage.description}</p>
					<CardActions className="justify-center mt-4">
						<Kbd>{jayJsPackage.packageName}</Kbd>
					</CardActions>
				</CardBody>
			</a>
		</Card>
	);
}
