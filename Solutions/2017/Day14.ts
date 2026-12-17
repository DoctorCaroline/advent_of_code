import * as utils from "../../AdventOfCodeUtils";
import * as knotHash from "./KnotHash";

/** Day 14 Solution */
export function solution(rawInput: string[]): utils.Solution {
	
	const hashes: string[] = [];
	for (let rowIdx = 0; rowIdx < 128; rowIdx++) {
		const input = rawInput[0] + "-" + rowIdx;
		hashes.push(knotHash.hash(input));
	}

	const binaries = hashes.map(hash =>
		hash.split("").map(hexDigit =>
			Number.parseInt(hexDigit, 16).toString(2).padStart(4, "0").split("")
		).flat()
	);

	const out = [0, 0]; // [Bits used, Number of regions]
	while (true) {
		const bitsBlanked = __blankNextRegion(binaries);
		if (!bitsBlanked) { break; }
		out[0] += bitsBlanked;
		out[1]++;
	}

	return out;
}

function __blankNextRegion(binaries: string[][]): number {
	let startBit: number[] = [];
	for (let row = 0; row < binaries.length; row++) {
		for (let col = 0; col < binaries.length; col++) {
			if (binaries[row][col] === "0") { continue; }
			startBit = [row, col];
			break;
		}
		if (startBit.length) { break; }
	}
	
	if (!startBit.length) { return 0; }

	const visited: Set<string> = new Set();
	const stack: number[][] = [startBit];
	while (stack.length) {
		const currentBit = stack.pop()!;
		const locStr = currentBit.join(",");
		if (visited.has(locStr)) { continue; }
		visited.add(locStr);
		binaries[currentBit[0]][currentBit[1]] = "0";
		for (const neighbor of utils._getAdjacents(currentBit)) {
			if (binaries[neighbor[0]]?.[neighbor[1]] === "1") {
				stack.push(neighbor);
			}
		}
	}
	return visited.size;
}