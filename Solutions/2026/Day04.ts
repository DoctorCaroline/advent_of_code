import * as utils from "../../AdventOfCodeUtils";

/** Day 4 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const out = [0, 0];

	for (const template of rawInput) {
		out[0] += __findMinimumLengthPattern(template);
	}

	const megabarcode = rawInput.join("");
	out[1] = __findMinimumLengthPattern(megabarcode);

	return out;
}

function __findMinimumLengthPattern(template: string): number {
	for (let length = 1; length < template.length; length++) {
		let fits = true;
		const pattern: (string | undefined)[] = Array(length).fill(undefined);
		for (let idx = 0; idx < template.length; idx++) {
			if (template[idx] === "?") { continue; } // Wild card, nothing to fit to
			if (template[idx] === pattern[idx % length]) { continue; } // Already fits assigned character
			
			if (pattern[idx % length] === undefined) {
				// Required character + pattern still unassigned => Assign to pattern
				pattern[idx % length] = template[idx];
			}
			else {
				// Required character + template assigned to something else => Unworkable; try next length
				fits = false;
				break;
			}
		}
		if (fits) { return length; }
	}
	return template.length;
}