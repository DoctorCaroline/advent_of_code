import * as utils from "../../AdventOfCodeUtils";

const __copyPattern = /^cpy (.*) (.*)$/;
const __incrementPattern = /^inc (.*)$/;
const __decrementPattern = /^dec (.*)$/;
const __jumpPattern = /^jnz (.*) (.*)$/;

/** Day 12 Solution */
export function solution(rawInput: string[]): utils.Solution {

	// rawInput = [
	// 	"cpy 41 a",
	// 	"inc a",
	// 	"inc a",
	// 	"dec a",
	// 	"jnz a 2",
	// 	"dec a",
	// ];
	
	const registers: utils.StringKeyedObject<number> = {};
	let cursor = 0;
	
	const fns = rawInput.map((cmd: string) => {
		const copy = cmd.match(__copyPattern);
		if (copy && isNaN(+copy[1])) {
			registers[copy[1]] = 0;
			registers[copy[2]] = 0;
			return () => { registers[copy[2]] = registers[copy[1]]; cursor++; };
		}
		if (copy && !isNaN(+copy[1])) {
			registers[copy[2]] = 0;
			return () => { registers[copy[2]] = +copy[1]; cursor++; };
		}

		const increment = cmd.match(__incrementPattern);
		if (increment) {
			registers[increment[1]] = 0;
			return () => { registers[increment[1]]++; cursor++; };
		}

		const decrement = cmd.match(__decrementPattern);
		if (decrement) {
			registers[decrement[1]] = 0;
			return () => { registers[decrement[1]]--; cursor++; };
		}

		const jump = cmd.match(__jumpPattern);
		if (jump && isNaN(+jump[1])) {
			registers[jump[1]] = 0;
			return () => registers[jump[1]] !== 0 ? (cursor += +jump[2]) : cursor++;
		}
		if (jump && !isNaN(+jump[1])) {
			return () => +jump[1] !== 0 ? (cursor += +jump[2]) : cursor++;
		}
	});

	const out: utils.Solution = [];
	while (cursor >= 0 && cursor < fns.length) { fns[cursor]!(); }
	out.push(registers["a"]);

	cursor = 0;
	for (const key in registers) { registers[key] = 0; }
	registers["c"] = 1;
	
	while (cursor >= 0 && cursor < fns.length) { fns[cursor]!(); }
	out.push(registers["a"]);
	
	return out;
}