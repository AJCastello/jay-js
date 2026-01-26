import {
	CallToAction,
	CodeExamples,
	Community,
	FeaturesSection,
	GettingStarted,
	Hero,
	Packages,
	WhyJayJS,
} from "../components/home";

export function Home() {
	return (
		<main>
			<Hero />
			<FeaturesSection />
			<WhyJayJS />
			<Packages />
			<CodeExamples />
			<GettingStarted />
			<Community />
			<CallToAction />
		</main>
	);
}
