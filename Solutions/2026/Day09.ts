import * as utils from "../../AdventOfCodeUtils";

/** Day 9 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const board: string[][] = [];
	for (const line of rawInput) { board.push(line.split("")); }
	
	__fillBoard(board);
	const out = [__getMicroseconds(board)];
	while (board.some(row => row.some(cell => cell === "."))) { __fillBoard(board, true); }
	out.push(__getMicroseconds(board));

	return out;
}

function __fillBoard(board: string[][], considerLoops?: boolean): void {
	const newDamageFixed: number[][] = [];
	for (const row in board) {
		for (const col in board[row]) {
			if (board[row][col] !== ".") { continue; }
			if (__attemptTraceFix(board, +row, +col, considerLoops)) { newDamageFixed.push([+row, +col]); }
		}
	}

	while (newDamageFixed.length) {
		const toSample = [...newDamageFixed];
		newDamageFixed.length = 0;
		for (const newFix of toSample) {
			const neighbors = utils._getAdjacents(newFix);
			for (const neighbor of neighbors) {
				if (board[neighbor[0]]?.[neighbor[1]] !== ".") { continue; }
				if (__attemptTraceFix(board, neighbor[0], neighbor[1], considerLoops)) { newDamageFixed.push(neighbor); }
			}
		}
	}
}

function __attemptTraceFix(board: string[][], row: number, col: number, considerLoops?: boolean): boolean {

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
	
	// Not determinate without looping considerations
	if (linesIn.length < 2 && blockages.length < 2) {
		if (considerLoops && linesIn.length === 1 && blockages.length === 1) {
			return __considerLoops(board, linesIn[0], row, col);
		}
		return false;
	}

	if (blockages.length === 2) {
		linesIn.length = 0;
		linesIn.push(...neighbors.filter(neighbor => !blockages.includes(neighbor)));
	}

	board[row][col] = __getConnector(row, col, linesIn);
	return true;
}

function __considerLoops(board: string[][], firstTrace: number[], row: number, col: number): boolean {
	const neighbors = utils._getAdjacents([row, col]);
	let prev = [row, col];
	let trace = [...firstTrace];
	while (board[trace[0]][trace[1]] !== ".") {
		switch (board[trace[0]][trace[1]]) {
			case "J":
				if (prev[0] !== trace[0]) { [prev, trace] = [trace, [trace[0], trace[1] - 1]]; }
				else { [prev, trace] = [trace, [trace[0] - 1, trace[1]]]; }
				break;
			case "7":
				if (prev[0] !== trace[0]) { [prev, trace] = [trace, [trace[0], trace[1] - 1]]; }
				else { [prev, trace] = [trace, [trace[0] + 1, trace[1]]]; }
				break;
			case "F":
				if (prev[0] !== trace[0]) { [prev, trace] = [trace, [trace[0], trace[1] + 1]]; }
				else { [prev, trace] = [trace, [trace[0] + 1, trace[1]]]; }
				break;
			case "L":
				if (prev[0] !== trace[0]) { [prev, trace] = [trace, [trace[0], trace[1] + 1]]; }
				else { [prev, trace] = [trace, [trace[0] - 1, trace[1]]]; }
				break;
			case "-":
				[prev, trace] = [trace, [trace[0], 2 * trace[1] - prev[1]]];
				break;
			case "|":
				[prev, trace] = [trace, [2 * trace[0] - prev[0], trace[1]]];
				break;
		}
	}
	
	if (utils._manhattanDistance([row, col], trace) > 1) { return false; }

	const validNeighbors = neighbors.filter(neighbor =>
		(neighbor[0] === firstTrace[0] && neighbor[1] === firstTrace[1])
		|| (
			board[neighbor[0]]?.[neighbor[1]] === "."
			&& !(neighbor[0] === trace[0] && neighbor[1] === trace[1])
		)
	);

	board[row][col] = __getConnector(row, col, validNeighbors);
	return true;
}

function __getConnector(row: number, col: number, linesIn: number[][]): string {
	const possibilities: string[][] = [];
	for (const neighbor of linesIn) {
		if (neighbor[0] > row) { possibilities.push(["7", "F", "|"]); } // To below
		if (neighbor[0] < row) { possibilities.push(["L", "J", "|"]); } // To above
		if (neighbor[1] > col) { possibilities.push(["L", "F", "-"]); } // To right
		if (neighbor[1] < col) { possibilities.push(["J", "7", "-"]); } // To left
	}
	return possibilities[0].filter(possibility => possibilities[1].includes(possibility))[0];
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