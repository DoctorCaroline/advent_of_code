import * as utils from "../../AdventOfCodeUtils";
import * as knotHash from "./KnotHash";

/** Day 10 Solution */
export function solution(rawInput: string[]): utils.Solution {
	return [
		knotHash.simpleHash(rawInput[0]),
		knotHash.hash(rawInput[0]),
	];
}