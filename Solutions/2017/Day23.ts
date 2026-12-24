import * as utils from "../../AdventOfCodeUtils";

/** Day 23 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const registers: utils.StringKeyedObject<number> = {};
	for (const letter of "abcdefgh") {
		registers[letter] = 0;
	}

	const fns: VoidFunction[] = [];
	let cursor = 0;
	let mulCount = 0;

	for (const line of rawInput) {
		const [cmd, arg1, arg2] = line.split(" ");
		switch (cmd) {
			case "set":
				fns.push(
					isNaN(+arg2)
						? () => { registers[arg1] = registers[arg2]; }
						: () => { registers[arg1] = +arg2; }
				);
				break;
			case "sub":
				fns.push(
					isNaN(+arg2)
						? () => { registers[arg1] -= registers[arg2]; }
						: () => { registers[arg1] -= +arg2; }
				);
				break;
			case "mul":
				fns.push(
					isNaN(+arg2)
						? () => { registers[arg1] *= registers[arg2]; mulCount++; }
						: () => { registers[arg1] *= +arg2; mulCount++; }
				);
				break;
			case "jnz":
				fns.push(
					isNaN(+arg1)
						? isNaN(+arg2)
							? () => { registers[arg1] !== 0 && (cursor += registers[arg2] - 1); }
							: () => { registers[arg1] !== 0 && (cursor += +arg2 - 1); }
						: isNaN(+arg2)
							? () => { +arg1 !== 0 && (cursor += registers[arg2] - 1); }
							: () => { +arg1 !== 0 && (cursor += +arg2 - 1); }
				);
				break;
		}
	}

	while (cursor >= 0 && cursor < fns.length) {
		fns[cursor]();
		cursor++;
	}

	const lowBound = __numPart(rawInput[0]) * __numPart(rawInput[4]) - __numPart(rawInput[5]);
	const highBound = lowBound - __numPart(rawInput[7]);
	let nonPrimes = 0;
	for (let num = lowBound; num <= highBound; num -= __numPart(rawInput[rawInput.length - 2])) {
		nonPrimes += +!__isPrime(num);
	}

	return [mulCount, nonPrimes];
}

function __numPart(cmd: string): number {
	return +cmd.split(" ")[2];
}

function __isPrime(n: number): boolean {
	for (let div = 2; div <= Math.sqrt(n); div++) {
		if (n % div === 0) { return false; }
	}
	return true;
}

type VoidFunction = () => void;