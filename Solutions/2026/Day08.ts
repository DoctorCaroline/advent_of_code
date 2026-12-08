import * as utils from "../../AdventOfCodeUtils";

/** Day 8 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const seed = rawInput.shift()!.split(": ")[1];
	const start = +rawInput.shift()!.split(": ")[1] - 1;
	const length = +rawInput.shift()!.split(": ")[1];

	return [
		__getPassword(seed, start, length),
		__getPassword(seed, start + 10 ** 14, length),
	];
}

function __getPassword(seed: string, start: number, length: number): string {
	const offset = seed.length;
	let password = "";
	for (let idx = start; idx < start + length; idx++) {
		let informer = idx;
		while (informer >= seed.length) { informer = __getInfomerAddress(informer, offset); }
		password += seed[informer];
	}
	return password;
}

function __getInfomerAddress(address: number, offset: number): number {
	if (address < offset) { return address; }
	const sample = __getSampleStart(address, offset);
	const upperLimit = ((sample + 1) * (sample + 2)) / 2 + offset - 1;
	return sample + upperLimit - address;
}

function __getSampleStart(address: number, offset: number): number {
	let x = Math.floor(Math.sqrt(2 * (address - offset)));
    while (x * (x + 1) / 2 <= address - offset) { x++; }
    return x - 1;
}