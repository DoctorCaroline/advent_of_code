/**
 * Knot hash algorithm for Advent of Code 2017
 */
export function hash(input: string, day10Part1?: boolean): string {
	const parsed = input.split("").map(char => char.charCodeAt(0));
	return __hash(parsed, 64, true);
}

export function simpleHash(input: string): string {
	const parsed = input.split(",").map(n => +n);
	return __hash(parsed, 1, false, true);
}

function __hash(input: number[], rounds: number, salt: boolean, returnSimpleProduct?: boolean): string {
	const arr: number[] = new Array(256).fill(0).map((_, idx) => idx);
	let cursor = 0;
	let skipSize = 0;
	const fullInput = [...input];
	if (salt) { fullInput.push(17, 31, 73, 47, 23); }

	for (let round = 0; round < rounds; round++) {
		for (let idx = 0; idx < fullInput.length; idx++) {
			const length = fullInput[idx];
			for (let swapIdx = 0; swapIdx < Math.floor(length / 2); swapIdx++) {
				const idxA = (cursor + length - swapIdx - 1) % 256;
				const idxB = (cursor + swapIdx) % 256;
				arr[idxA] ^= arr[idxB];
				arr[idxB] ^= arr[idxA];
				arr[idxA] ^= arr[idxB];
			}
			cursor += length + skipSize;
			cursor %= 256;
			skipSize++;
			skipSize %= 256;
		}
	}

	if (returnSimpleProduct) { return (arr[0] * arr[1]).toString(); }

	let hash = "";
	let xor = 0;
	for (let idx = 0; idx < 256; idx++) {
		xor ^= arr[idx];
		if (idx % 16 === 15) {
			hash += xor.toString(16).padStart(2, "0");
			xor = 0;
		}
	}
	return hash;
}