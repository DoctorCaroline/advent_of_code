import * as utils from "../../AdventOfCodeUtils";

/** Day 21 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const rules: Map<string, string> = new Map();
	for (const line of rawInput) {
		const [current, next] = line.match(/^(.*) => (.*)$/)!.slice(1, 3);
		const analogs = __getAllAnalogs(current);
		for (const analog of analogs) { rules.set(analog, next); }
	}

	let pattern = __deserialize(".#./..#/###");
	
	const out: utils.Solution = [];
	for (let iteration = 1; iteration <= 18; iteration++) {
		pattern = __iterate(rules, pattern);
		if (iteration === 5) { out.push(__countOnPixels(pattern)); }
	}
	out.push(__countOnPixels(pattern));

	return out;
}

function __getAllAnalogs(serial: string): string[] {
	const block = __deserialize(serial);

	// One analog (original)
	const mirrors: string[][][] = [block];

	// Mirror over X=Y (two analogs)
	const mirror: string[][] = [];
	for (let row = 0; row < block.length; row++) {
		const colToRow: string[] = [];
		for (let col = 0; col < block.length; col++) {
			colToRow.push(block[col][row]);
		}
		mirror.push(colToRow);
	}
	mirrors.push(mirror);

	// Mirror over X axis (four analogs)
	for (let idx = 0; idx < 2; idx++) {
		mirrors.push([...mirrors[idx]].reverse());
	}

	// Mirror over Y axis (eight analogs)
	for (let idx = 0; idx < 4; idx++) {
		mirrors.push([...mirrors[idx]].map(row => [...row].reverse()));
	}

	return mirrors.map(__serialize);
}

function __iterate(rules: Map<string, string>, pattern: string[][]): string[][] {
	const compartments = __compartmentalize(pattern);
	for (let row = 0; row < compartments.length; row++) {
		for (let col = 0; col < compartments.length; col++) {
			const oldBlockSerial = __serialize(compartments[row][col]);
			const newBlockSerial = rules.get(oldBlockSerial)!;
			compartments[row][col] = __deserialize(newBlockSerial);
		}
	}
	return __conjoin(compartments);
}

function __compartmentalize(patternIn: string[][]): string[][][][] {
	const patternOut: string[][][][] = [];
	const blockSize = patternIn.length % 2 === 0 ? 2 : 3;
	const blocksCount = patternIn.length / blockSize;
	for (let blockRow = 0; blockRow < blocksCount; blockRow++) {
		const inRows = patternIn.slice(blockRow * blockSize, (blockRow + 1) * blockSize);
		const blocks: string[][][] = [];
		let currentBlock: string[][] = [];
		for (let col = 0; col < patternIn.length; col++) {
			while (currentBlock.length < blockSize) { currentBlock.push([]); }
			for (let row = 0; row < currentBlock.length; row++) {
				currentBlock[row].push(inRows[row][col]);
			}
			if (currentBlock[0].length === currentBlock.length) {
				blocks.push(currentBlock);
				currentBlock = [];
			}
		}
		patternOut.push(blocks);
	}
	return patternOut;
}

function __conjoin(patternIn: string[][][][]): string[][] {
	const patternOut: string[][] = [];
	for (let blockRow = 0; blockRow < patternIn.length; blockRow++) {
		const currentRows: string[][] = [];
		while (currentRows.length < patternIn[blockRow][0].length) { currentRows.push([]); }
		for (let blockCol = 0; blockCol < patternIn.length; blockCol++) {
			const block = patternIn[blockRow][blockCol];
			for (let col = 0; col < block.length; col++) {
				for (let row = 0; row < block.length; row++) {
					currentRows[row].push(block[row][col]);
				}
			}
		}
		patternOut.push(...currentRows);
	}
	return patternOut;
}

function __countOnPixels(block: string[][]): number {
	return block.flat().filter(el => el === "#").length;
}

function __deserialize(serial: string): string[][] {
	return serial.split("/").map(row => row.split(""));
}

function __serialize(block: string[][]): string {
	return block.map(row => row.join("")).join("/");
}