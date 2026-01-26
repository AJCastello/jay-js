import { faceChalk, log } from "../../../utils/terminal.js";
import {
	downloadComponents,
	type DownloadOptions,
} from "../modules/download-components.js";

export async function ui(
	components: string[],
	options: DownloadOptions = {},
) {
	try {
		const componentList = components.join(", ");
		log`{bold 📦 Instalando componentes:} {cyan ${componentList}}`;
		console.log();

		await downloadComponents(components, options);

		if (!options.dryRun) {
			console.log();
			log`{gray 💡 Dica: Importe os componentes onde necessário no seu projeto}`;
		}
	} catch (error) {
		console.error(faceChalk`{red ✗ Erro ao instalar componentes:}`, error);
		if (error instanceof Error) {
			console.error(faceChalk`{red ${error.message}}`);
		}
		process.exit(1);
	}
}
