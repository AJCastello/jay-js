import { IconTranslateDuotone } from "../icons";
import { Dropdown, DropdownContent, DropdownLabel, Menu, MenuItem } from "../ui";

export function SelectLocation() {
	return (
		<div>
			<Dropdown toEnd={true}>
				<DropdownLabel className="btn">
					<IconTranslateDuotone className="text-xl" />
				</DropdownLabel>
				<DropdownContent className="p-4 shadow-lg bg-base-200 rounded-box w-52">
					<Menu size="menu-md" position="menu-vertical">
						<MenuItem>
							<p>Portuguese</p>
						</MenuItem>
						<MenuItem>
							<p>English</p>
						</MenuItem>
						<MenuItem>
							<p>French</p>
						</MenuItem>
					</Menu>
				</DropdownContent>
			</Dropdown>
		</div>
	);
}
