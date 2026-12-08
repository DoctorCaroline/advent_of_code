import * as utils from "../../AdventOfCodeUtils";

/** Day 8 Solution */
export function solution(rawInput: string[]): utils.Solution {
	let [seed, start, length]: (string | number)[] = rawInput.map(line => line.split(": ")[1]);
	start = +start - 1;
	length = +length;

	const arr = seed.split("");
	for (let idx = 0; arr.length < +start + +length; idx++) {
		const slice = arr.slice(idx, 2 * idx + 1);
		slice.reverse();
		arr.push(...slice);
	}

	let pw = "";
	for (let idx = +start; idx < +start + +length; idx++) {
		pw += arr[idx];
	}
	return [pw];
}