import * as utils from "../../AdventOfCodeUtils";

/** Day 17 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const steps = +rawInput[0];

	let listEntry = utils._makeLinkedList<number>([0], true)!;
	for (let value = 1; value <= 2017; value++) {
		for (let step = 0; step < steps; step++) { listEntry = listEntry.next!; }
		utils._linkedListInsertAfter<number>(listEntry, value);
		listEntry = listEntry.next!;
	}

	const after2017 = listEntry.next!.value;

	let after0: number = 0;
	let cursor = 0;
	let length = 1;
	for (let value = 1; value <= 50000000; value++) {
		cursor = (cursor + steps) % length;
		length++;
		cursor = (cursor + 1) % length;
		if (cursor === 1) { after0 = value; }
	}

	return [after2017, after0];
}