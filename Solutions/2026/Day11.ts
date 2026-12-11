import * as utils from "../../AdventOfCodeUtils";

const __commandPattern = /^(?:(.*) if (.*)$)|(^.*$)/;
const __plusPattern = /^acc = acc \+ (.*)$/;
const __minusPattern = /^acc = (.*) - acc$/;
const __conditionPattern = /^acc (<|>) (.*)$/;

/** Day 11 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const commands: ICommand[] = [];
	let acc = 2026;
	for (const cmdStr of rawInput) {
		const cmd = cmdStr.match(__commandPattern)!;
		eval(cmd[2]) && eval(cmd[1]) || eval(cmd[3]);
		commands.push({
			op: cmd[1] || cmd[3],
			cond: cmd[2],
		});
	}

	let ranges: Range[] = [[-10000000000000000n, 10000000000000000n, 1n]];
	for (const command of commands) {
		ranges = __applyCommand(command, ranges);
	}
	for (const range of ranges) {
		if (range[1] >= 2026) { return [acc, range[2]]; }
	}

	throw new Error("2026 not found in any range!");
}

function __applyCommand(command: ICommand, ranges: Range[]): Range[] {
	if (command.cond) {
		__splitRanges(command.cond, ranges);
	}
	for (const range of ranges) {
		const acc = range[0];
		if (command.cond && !eval(command.cond)) { continue; }
		__transform(command.op, range);
	}
	return __cleanUpRanges(ranges);
}

function __splitRanges(condition: string, ranges: Range[]): void {
	const match = condition.match(__conditionPattern)!;
	const splitPoints = [BigInt(+match[2]), BigInt(+match[2]) + (match[1] === "<" ? -1n : 1n)].sort((a, b) => a > b ? 1 : -1);
	for (let idx = 0; idx < ranges.length; idx++) {
		if (ranges[idx][1] < splitPoints[0]) { continue; }
		if (ranges[idx][1] === splitPoints[0]) { return; }
		if (ranges[idx][0] === splitPoints[0] && ranges[idx][1] === splitPoints[1]) { return; }
		const newRange = [splitPoints[1], ranges[idx][1], ranges[idx][2]];
		ranges[idx][1] = splitPoints[0];
		ranges.push(newRange as Range);
		break;
	}
}

function __transform(op: string, range: Range): void {
	const plus = op.match(__plusPattern);
	if (plus) {
		const addend = BigInt(+plus[1]);
		range[0] += addend;
		range[1] += addend;
		return;
	}

	const minus = op.match(__minusPattern);
	if (minus) {
		const minuend = BigInt(+minus[1]);
		range[0] = minuend - range[0];
		range[1] = minuend - range[1];
		[range[0], range[1]] = [range[1], range[0]];
	}
}

function __cleanUpRanges(ranges: Range[]): Range[] {
	const countMap: Map<bigint, bigint> = new Map();
	const rangesOut: Range[] = [];
	for (const range of ranges) {
		let loCount = countMap.get(range[0]) ?? 0n;
		loCount += range[2];
		countMap.set(range[0], loCount);
		let hiCount = countMap.get(range[1] + 1n) ?? 0n;
		hiCount -= range[2];
		countMap.set(range[1] + 1n, hiCount);
	}
	const points = [...countMap.keys()].sort((a, b) => a > b ? 1 : -1);
	let count = 0n;
	for (let idx = 0; idx < points.length - 1; idx++) {
		count = count + countMap.get(points[idx])!;
		const lo = points[idx];
		const hi = points[idx + 1] - 1n;
		rangesOut.push([lo, hi, count]);
	}
	return rangesOut;
}

type Range = [bigint, bigint, bigint];

interface ICommand {
	op: string,
	cond?: string,
}