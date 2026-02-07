export interface IFragment extends Partial<Omit<DocumentFragment, "children">> {
	children: string | Node | null | undefined | boolean | (string | Node | null | undefined | boolean)[];
}
