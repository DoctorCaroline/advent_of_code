import * as utils from "../../AdventOfCodeUtils";

/** Day 5 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const cmdMatches = rawInput[0].matchAll(/(\[[^ ]*\])/g);
	const commandStrs: string[] = [];
	for (const match of cmdMatches) {
		commandStrs.push(match[0].replace("[", "").replace("]", ""));
	}
	const functions = commandStrs.map(__getFunction);

	const out: utils.Solution = [];

	const numbers: Set<string> = new Set();
	numbers.add("0");
	const tryNext = new Set(numbers);

	for (let iter = 0; tryNext.size; iter++) {
		if (iter === 3) { out.push(__sumSet(numbers)); }

		const tryNow = new Set(tryNext);
		tryNext.clear();

		for (const num of tryNow) {
			for (const fn of functions) {
				const out = fn(num);
				if (out.length > 4) { continue; }
				if (numbers.has(out)) { continue; }
				numbers.add(out);
				tryNext.add(out);
			}
		}
	}

	out.push(__sumSet(numbers));
	return out;
}

function __getFunction(command: string): MicrowaveFunction {
	
	const appendMatch = command.match(/^(\d+)$/);
	if (appendMatch) {
		return (digits: string) => digits === "0"
			? appendMatch[1]
			: digits + appendMatch[1];
	}

	const multMatch = command.match(/^\*(\d+)$/);
	if (multMatch) {
		return (digits: string) => (Number.parseInt(digits) * +multMatch[1]).toString();
	}

	const divMatch = command.match(/^\/(\d+)$/);
	if (divMatch) {
		return (digits: string) => Math.floor(Number.parseInt(digits) / +divMatch[1]).toString();
	}

	const replaceMatch = command.match(/^(\d+)->(\d+)$/);
	if (replaceMatch) {
		return (digits: string) => {
			while (digits.includes(replaceMatch[1])) { digits = digits.replace(replaceMatch[1], replaceMatch[2]); }
			return digits;
		}
	}

	if (command === "oct") {
		return (digits: string) => {
			const out: number[] = [];
			let dec = Number.parseInt(digits);
			while (dec > 0) {
				const rem = dec % 8;
				out.unshift(rem);
				dec = Math.floor(dec / 8);
			}
			return out.join("") || "0";
		}
	}

	if (command === "bksp") {
		return (digits: string) => digits.substring(0, digits.length - 1) || "0";
	}

	throw new Error("Command not recognized.");
}

function __sumSet(set: Set<string>): number {
	let sum = 0;
	set.forEach(n => sum += +n);
	return sum;
}

type MicrowaveFunction = (digits: string) => string;