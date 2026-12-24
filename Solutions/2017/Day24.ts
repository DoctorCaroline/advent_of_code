import { InputRequest } from "../../AdventOfCodeInputManager";
import * as utils from "../../AdventOfCodeUtils";

/** Day 24 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const available: Set<string> = new Set(rawInput);
	const bestBridges = __tryExtendBridge(available, 0, 0, "0");
	return [bestBridges.strongest, bestBridges.strengthOfLongest];
}

function __tryExtendBridge(available: Set<string>, strength: number, length: number, match: string): IOptimalAttributes {
	const nextPossible = [...available.values()].filter(pair => pair.split("/").includes(match));
	if (nextPossible.length === 0) { return { strongest: strength, longest: length, strengthOfLongest: strength }; }

	const bestBridges: IOptimalAttributes = { strongest: 0, longest: 0, strengthOfLongest: 0 };
	for (const nextLink of nextPossible) {
		available.delete(nextLink);
		const split = nextLink.split("/");
		const nextMatch = split.filter(num => num !== match)[0] ?? match;
		const nextStrength = split.map(n => +n).reduce((prev, val) => prev + val, strength);

		const bestWithLink = __tryExtendBridge(available, nextStrength, length + 1, nextMatch);
		
		bestBridges.strongest = Math.max(bestBridges.strongest, bestWithLink.strongest);

		if (bestWithLink.longest === bestBridges.longest) {
			bestBridges.strengthOfLongest = Math.max(bestBridges.strengthOfLongest, bestWithLink.strengthOfLongest);
		}
		else if (bestWithLink.longest > bestBridges.longest) {
			bestBridges.longest = bestWithLink.longest;
			bestBridges.strengthOfLongest = bestWithLink.strengthOfLongest;
		}

		available.add(nextLink);
	}
	return bestBridges;
}

interface IOptimalAttributes {
	strongest: number;
	longest: number;
	strengthOfLongest: number;
}