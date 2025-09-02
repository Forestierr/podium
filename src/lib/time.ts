export function getEpochInLocalTime(): number {
	const now = new Date();
	const localEpochStart = new Date(
		now.getFullYear(),
		now.getMonth(),
		now.getDate(),
		now.getHours(),
		now.getMinutes(),
		now.getSeconds(),
		now.getMilliseconds(),
	);
	const offset = new Date(1970, 0, 1).getTimezoneOffset() * 60 * 1000;
	const localEpochMillis =
		now.getTime() - new Date(1970, 0, 1).getTime() + offset;
	return localEpochMillis;
}
