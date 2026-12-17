import * as utils from "../../AdventOfCodeUtils";

/** Day 15 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const factorA = 16807;
	const factorB = 48271;
	const mod = 2147483647;
	const judgeMod = 2 ** 16;
	const seeds = rawInput.map(line => +line.match(/(\d+)/)![1]);

	const out = [0, 0];

	let [valA, valB] = seeds;
	for (let _ = 0; _ < 40000000; _++) {
		valA = (valA * factorA) % mod;
		valB = (valB * factorB) % mod;
		if (valA % judgeMod === valB % judgeMod) { out[0]++; }
	}

	[valA, valB] = seeds;
	for (let _ = 0; _ < 5000000; _++) {
		do { valA = (valA * factorA) % mod; } while (valA % 4);
		do { valB = (valB * factorB) % mod; } while (valB % 8);
		if (valA % judgeMod === valB % judgeMod) { out[1]++; }
	}
	
	return out;
}