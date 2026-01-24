export const calculateBmr = ({ gender, age, heightCm, weightKg }) => {
	// Validate required inputs.
	if (!age || !heightCm || !weightKg) {
		return null;
	}

	// Normalize gender input to uppercase string to avoid case issues
	const g = String(gender ?? "").toUpperCase();

	// If gender is male, use male Mifflin–St Jeor formula
	if (g === "MALE") {
		// BMR = 10×weight(kg) + 6.25×height(cm) − 5×age + 5
		return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
	}

	// If gender is female, use female Mifflin–St Jeor formula
	if (g === "F" || g === "FEMALE") {
		// BMR = 10×weight(kg) + 6.25×height(cm) − 5×age − 161
		return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
	}

	return null;
};
