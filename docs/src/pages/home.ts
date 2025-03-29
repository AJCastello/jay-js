import { Section } from "@jay-js/ui";
import { Hero, Watch, FaqHeader, FaqList, CallToAction } from "../components/home";
import { ForWho } from "../components/home/for-who";
import { Note } from "../components/home/note";
import { Wizard } from "../components/home/wizard";
import { Features } from "../components/home/features";
import { Numbers } from "../components/home/numbers";
import { Pricing } from "../components/home/pricing/pricing";

export function Home() {
	return Section({
		tag: "main",
		children: [
			Hero(),
			Note(),
			ForWho(),
			Wizard(),
			Features(),
			Watch(),
			// Video(),
			Pricing(),
			Numbers(),
			// Benefits(),
			// Customers(),
			// Highlight(),
			// Offer(),
			// TestimonialsHeader(),
			// TestimonialsList(),
			FaqHeader(),
			FaqList(),
			CallToAction()
		]
	});
}
