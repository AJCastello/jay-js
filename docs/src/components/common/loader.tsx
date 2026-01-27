import { Loading } from "../ui";

export function Loader() {
	return (
		<div className="flex justify-center items-center p-10 h-full w-full flex-grow">
			{Loading({
				className: "text-primary",
				size: "loading-lg",
			})}
		</div>
	);
}
