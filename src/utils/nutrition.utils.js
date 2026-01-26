export function calculateBmrKcalPerDay(user) {
	const age = Number(user?.age);
	const heightCm = Number(user?.heightCm);
	const weightKg = Number(user?.weightKg);

	if (
		!Number.isFinite(age) ||
		!Number.isFinite(heightCm) ||
		!Number.isFinite(weightKg)
	) {
		return null;
	}

	if (user?.gender === "MALE") {
		return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
	}

	if (user?.gender === "FEMALE") {
		return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
	}

	return null;
}
