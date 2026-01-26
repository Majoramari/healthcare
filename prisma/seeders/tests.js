/*
  Purpose:
  - Seeds a reference list of common medical tests and their normal ranges.
  - Uses upserts so it can be safely re-run.
*/

import prisma from "../../src/lib/prisma.js";

/**
 * Seeds medical tests and their reference ranges.
 */
export default async function seedMedicalTests() {
	try {
		const tests = [
			{ name: "Hemoglobin", unit: "g/dL", low: 12.0, high: 17.5 },
			{ name: "Hematocrit", unit: "%", low: 36.0, high: 50.0 },
			{ name: "WBC", unit: "x10^9/L", low: 4.0, high: 11.0 },
			{ name: "Platelets", unit: "x10^9/L", low: 150.0, high: 450.0 },
			{ name: "MCV", unit: "fL", low: 80.0, high: 100.0 },
			{ name: "MCH", unit: "pg", low: 27.0, high: 33.0 },
			{ name: "MCHC", unit: "g/dL", low: 32.0, high: 36.0 },
			{ name: "RDW", unit: "%", low: 11.5, high: 14.5 },
			{ name: "Glucose (fasting)", unit: "mg/dL", low: 70.0, high: 99.0 },
			{ name: "HbA1c", unit: "%", low: 4.0, high: 5.6 },
			{ name: "Total cholesterol", unit: "mg/dL", low: 0.0, high: 200.0 },
			{ name: "HDL cholesterol", unit: "mg/dL", low: 40.0, high: 60.0 },
			{ name: "LDL cholesterol", unit: "mg/dL", low: 0.0, high: 100.0 },
			{ name: "Triglycerides", unit: "mg/dL", low: 0.0, high: 150.0 },
			{ name: "Creatinine", unit: "mg/dL", low: 0.6, high: 1.3 },
			{ name: "BUN", unit: "mg/dL", low: 7.0, high: 20.0 },
			{ name: "Uric acid", unit: "mg/dL", low: 3.5, high: 7.2 },
			{ name: "Sodium", unit: "mmol/L", low: 135.0, high: 145.0 },
			{ name: "Potassium", unit: "mmol/L", low: 3.5, high: 5.1 },
			{ name: "Chloride", unit: "mmol/L", low: 98.0, high: 107.0 },
			{ name: "Calcium", unit: "mg/dL", low: 8.5, high: 10.2 },
			{ name: "Magnesium", unit: "mg/dL", low: 1.7, high: 2.2 },
			{ name: "Phosphate", unit: "mg/dL", low: 2.5, high: 4.5 },
			{ name: "Total protein", unit: "g/dL", low: 6.0, high: 8.3 },
			{ name: "Albumin", unit: "g/dL", low: 3.5, high: 5.0 },
			{ name: "Bilirubin (total)", unit: "mg/dL", low: 0.2, high: 1.2 },
			{ name: "ALT (SGPT)", unit: "U/L", low: 7.0, high: 56.0 },
			{ name: "AST (SGOT)", unit: "U/L", low: 10.0, high: 40.0 },
			{ name: "ALP", unit: "U/L", low: 44.0, high: 147.0 },
			{ name: "GGT", unit: "U/L", low: 9.0, high: 48.0 },
			{ name: "TSH", unit: "mIU/L", low: 0.4, high: 4.0 },
			{ name: "Free T4", unit: "ng/dL", low: 0.8, high: 1.8 },
			{ name: "Free T3", unit: "pg/mL", low: 2.3, high: 4.2 },
			{ name: "Vitamin B12", unit: "pg/mL", low: 200.0, high: 900.0 },
			{ name: "Folate", unit: "ng/mL", low: 2.0, high: 20.0 },
			{ name: "Vitamin D (25-OH)", unit: "ng/mL", low: 20.0, high: 50.0 },
			{ name: "CRP", unit: "mg/L", low: 0.0, high: 5.0 },
			{ name: "ESR", unit: "mm/hr", low: 0.0, high: 20.0 },
			{ name: "Iron", unit: "µg/dL", low: 60.0, high: 170.0 },
			{ name: "Ferritin", unit: "ng/mL", low: 20.0, high: 300.0 },
			{ name: "Transferrin", unit: "mg/dL", low: 200.0, high: 360.0 },
			{ name: "LDH", unit: "U/L", low: 140.0, high: 280.0 },
			{ name: "Amylase", unit: "U/L", low: 30.0, high: 110.0 },
			{ name: "Lipase", unit: "U/L", low: 10.0, high: 140.0 },
			{ name: "Procalcitonin", unit: "ng/mL", low: 0.0, high: 0.05 },
			{ name: "BNP", unit: "pg/mL", low: 0.0, high: 100.0 },
			{ name: "Troponin I", unit: "ng/mL", low: 0.0, high: 0.04 },
			{ name: "CK", unit: "U/L", low: 38.0, high: 174.0 },
			{ name: "CK-MB", unit: "ng/mL", low: 0.0, high: 5.0 },
		];

		for (const test of tests) {
			await prisma.medicalTest.upsert({
				where: { name: test.name },
				create: test,
				update: { unit: test.unit, low: test.low, high: test.high },
			});
		}

		console.log("✅ Done seeding medical tests.");
	} catch (error) {
		console.error("❌ Failed seeding medical tests.", error);
		throw error;
	}
}
