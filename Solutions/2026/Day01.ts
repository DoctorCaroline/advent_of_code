import * as utils from "../../AdventOfCodeUtils";

/** Day 1 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const histo: utils.StringKeyedObject<number> = {};
	for (const id of rawInput) {
		histo[id] = (histo[id] ?? 0) + 1;
	}

	const histoArr: [number, number][] = [];
	for (const id in histo) { histoArr.push([+id, histo[id]]); }
	
	histoArr.sort((a, b) => (b[1] - a[1]));

	const slices = [
		histoArr.slice(0, 3),
		histoArr.slice(histoArr.length - 3),
	];
	
	const out = slices.map(slice => slice.reduce((prod, pair) => prod * pair[0], 1));
	return out;
}