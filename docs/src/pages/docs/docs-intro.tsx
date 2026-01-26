import { ExplorePackages } from "../../components/docs/explore-packages";
import { Introduction } from "../../components/docs/introduction";
import { UnleashPotential } from "../../components/docs/unleash-potential";
import { WhyChoose } from "../../components/docs/why-choose";
import { DocsFooter } from "../../components/footer/docs-footer";
import { DocsNavBar } from "../../components/navbar/docs-nav-bar";

export function DocsIntro() {
	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-xl w-full mx-auto pb-8 pt-20  grow">
				<section>
					<Introduction />
					<WhyChoose />
					<ExplorePackages />
					<UnleashPotential />
				</section>
			</div>
			<DocsFooter />
		</section>
	);
}
