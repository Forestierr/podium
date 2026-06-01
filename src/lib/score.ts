export function checkTolerance(score1: number, score2: number): boolean {
	const higherScore = Math.max(score1, score2);
	const lowerScore = Math.min(score1, score2);
	const difference = higherScore - lowerScore;

	let tolerance: number;

	if (higherScore >= 9.5 && higherScore <= 10) {
		tolerance = 0.2;
	} else if (higherScore >= 8.8 && higherScore <= 9.4) {
		tolerance = 0.3;
	} else if (higherScore < 8.8) {
		tolerance = 0.5;
	} else if (lowerScore < 0.0 || higherScore > 10.0) {
		// Handle cases where the higher score is above 10 or lower than 0
		return false;
	} else {
		return false;
	}

	// Round to avoid floating point precision issues
	return Math.round(difference * 1000) / 1000 <= tolerance;
}
