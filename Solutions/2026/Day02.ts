import * as utils from "../../AdventOfCodeUtils";

/** Day 2 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const pattern = "roygbv";
	const antipattern = "rvbgyo";
	const unsorted = rawInput[0].split("");
	const sorted = [...unsorted].sort((a, b) => antipattern.indexOf(a) - antipattern.indexOf(b));

	let locs = [0, 0];
	for (const idx in unsorted) {
		while (unsorted[idx] !== pattern[++locs[0] % 6]) { continue; }
		while (sorted[idx] !== pattern[++locs[1] % 6]) { continue; }
	}

	return locs;
}