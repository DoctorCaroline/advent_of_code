import * as utils from "../../AdventOfCodeUtils";

const __spinPattern = /^s(\d+)$/;
const __exchangePattern = /^x(\d+)\/(\d+)$/;
const __partnerPattern = /^p([a-p])\/([a-p])$/;

/** Day 16 Solution */
export function solution(rawInput: string[]): utils.Solution {
	const circle = new Array(16).fill("") as ICircularArray;
	circle.zeroPoint = 0;
	circle.lookup = {};
	
	for (let idx = 0; idx < circle.length; idx++) {
		circle[idx] = String.fromCharCode(idx + "a".charCodeAt(0));
		circle.lookup[circle[idx]] = idx;
	}
	
	const initialSequence = __getSequence(circle);
	const dance = __getDance(rawInput[0].split(","));
	const out: utils.Solution = [];

	let period = 1;
	while (true) {
		__doTheDance(circle, dance);
		const sequence = __getSequence(circle);
		if (period === 1) { out.push(sequence); }
		if (sequence === initialSequence) { break; }
		period++;
	}

	const remainder = 10 ** 9 % period;
	for (let _ = 0; _ < remainder; _++) { __doTheDance(circle, dance); }
	out.push(__getSequence(circle));

	return out;
}

function __doTheDance(circle: ICircularArray, dance: DanceMove[]): void {
	for (const move of dance) { move(circle); }
}

function __getDance(moves: string[]): DanceMove[] {
	const dance: DanceMove[] = [];

	for (const move of moves) {
		const spin = move.match(__spinPattern);
		if (spin) {
			dance.push((circle: ICircularArray) => {
				circle.zeroPoint += (circle.length - +spin[1]) % circle.length;
			});
		}

		const exchange = move.match(__exchangePattern);
		if (exchange) {
			dance.push((circle: ICircularArray) => {
				const idxA = (circle.zeroPoint + +exchange[1]) % circle.length;
				const idxB = (circle.zeroPoint + +exchange[2]) % circle.length;
				const temp = circle[idxA];
				circle[idxA] = circle[idxB];
				circle[idxB] = temp;
				circle.lookup[circle[idxA]] = idxA;
				circle.lookup[circle[idxB]] = idxB;
			});
		}

		const partner = move.match(__partnerPattern);
		if (partner) {
			dance.push((circle: ICircularArray) => {
				const idxA = circle.lookup[partner[1]];
				const idxB = circle.lookup[partner[2]];
				const temp = circle[idxA];
				circle[idxA] = circle[idxB];
				circle[idxB] = temp;
				circle.lookup[circle[idxA]] = idxA;
				circle.lookup[circle[idxB]] = idxB;
			});
		}
	}

	return dance;
}

function __getSequence(circle: ICircularArray): string {
	let sequence = "";
	for (let idx = 0; idx < circle.length; idx++) {
		sequence += circle[(idx + circle.zeroPoint) % circle.length];
	}
	return sequence;
}

type DanceMove = (circle: ICircularArray) => void;

interface ICircularArray extends Array<string> {
	zeroPoint: number;
	lookup: utils.StringKeyedObject<number>;
}