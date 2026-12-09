import * as utils from "../../AdventOfCodeUtils";

/** Day 9 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const board: string[][] = [];
	for (const line of rawInput) { board.push(line.split("")); }
	
	const newDamageFixed: number[][] = [];
	for (const row in board) {
		for (const col in board[row]) {
			if (board[row][col] !== ".") { continue; }
			if (__attemptTraceFix(board, +row, +col)) { newDamageFixed.push([+row, +col]); }
		}
	}

	while (newDamageFixed.length) {
		const toSample = [...newDamageFixed];
		newDamageFixed.length = 0;
		for (const newFix of toSample) {
			const neighbors = utils._getAdjacents(newFix);
			for (const neighbor of neighbors) {
				if (board[neighbor[0]]?.[neighbor[1]] !== ".") { continue; }
				if (__attemptTraceFix(board, neighbor[0], neighbor[1])) { newDamageFixed.push(neighbor); }
			}
		}
	}

	const out = [__getMicroseconds(board)];
	return out;
}

function __attemptTraceFix(board: string[][], row: number, col: number): boolean {

	const neighbors = utils._getAdjacents([row, col]);
	let linesIn: number[][] = [];
	let blockages: number[][] = [];
	for (const neighbor of neighbors) {
		const value = board[neighbor[0]]?.[neighbor[1]];
		if (value === ".") { continue; }
		else if (!value || value === "#") { blockages.push(neighbor); }
		else if (neighbor[0] > row && "JL|".includes(value)) { linesIn.push(neighbor); } // From below
		else if (neighbor[0] < row && "7F|".includes(value)) { linesIn.push(neighbor); } // From above
		else if (neighbor[1] > col && "J7-".includes(value)) { linesIn.push(neighbor); } // From right
		else if (neighbor[1] < col && "FL-".includes(value)) { linesIn.push(neighbor); } // From left
		else blockages.push(neighbor);
	}
	
	if (linesIn.length < 2 && blockages.length < 2) { return false; } // Not determinate

	if (blockages.length === 2) {
		linesIn.length = 0;
		linesIn.push(...neighbors.filter(neighbor => !blockages.includes(neighbor)));
	}

	const possibilities: string[][] = [];
	for (const neighbor of linesIn) {
		if (neighbor[0] > row) { possibilities.push(["7", "F", "|"]); } // To below
		if (neighbor[0] < row) { possibilities.push(["L", "J", "|"]); } // To above
		if (neighbor[1] > col) { possibilities.push(["L", "F", "-"]); } // To right
		if (neighbor[1] < col) { possibilities.push(["J", "7", "-"]); } // To left
	}

	if (!possibilities.length) { debugger; }

	const newTrace = possibilities[0].filter(possibility => possibilities[1].includes(possibility))[0];
	board[row][col] = newTrace;

	return true;
}

function __getMicroseconds(board: string[][]): number {
	const baseTimes: Map<string, number> = new Map();
	baseTimes.set("|", 2);
	baseTimes.set("-", 3);
	baseTimes.set("F", 5);
	baseTimes.set("7", 7);
	baseTimes.set("L", 11);
	baseTimes.set("J", 13);
	
	let microseconds = 0;

	for (const row in board) {
		for (const col in board[row]) {
			const base = baseTimes.get(board[row][col]);
			if (!base) { continue; }
			const multiplier = 1 + +row + 1000 * +col;
			microseconds += base * multiplier;
		}
	}
	
	return microseconds;
}

function __printBoard(board: string[][]) {
	console.log("");
	for (const row of board) { console.log(row.join("")); }
}