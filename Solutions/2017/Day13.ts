import * as utils from "../../AdventOfCodeUtils";

const __linePattern = /^(\d+): (\d+)$/;

/** Day 13 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const depths: (number | null)[] = [];
	for (const line of rawInput) {
		const [position, depth] = line.match(__linePattern)!.slice(1, 3).map(n => +n);
		while (depths.length < position) { depths.push(null); }
		depths.push(depth);
	}

	let delay = 0;
	const severity = __runFirewall(depths, delay);
	while (__runFirewall(depths, ++delay)) { continue; }

	return [severity, delay];
}

function __runFirewall(depths: (number | null)[], delay: number): number {
	debugger;
	let severity = 0;
	for (let idx = 0; idx < depths.length; idx++) {
		const depth = depths[idx];
		if (!depth) { continue; }
		const period = 2 * depth - 2;
		if ((idx + delay) % period === 0) {
			severity += idx * depth;
			if (delay) { return -1; }
		}
	}
	return severity;
}