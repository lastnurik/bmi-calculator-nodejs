
const express = require('express');
const path = require('path');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, 'bmi.html'));
});

function calculateBmiAndCategory(weight, heightCm) {
	const heightM = heightCm / 100;
	const bmi = weight / (heightM * heightM);
	let category = '';
	let cssClass = '';
	if (bmi < 18.5) {
		category = 'Underweight';
		cssClass = 'bmi-underweight';
	} else if (bmi < 24.9) {
		category = 'Normal weight';
		cssClass = 'bmi-normal';
	} else if (bmi < 29.9) {
		category = 'Overweight';
		cssClass = 'bmi-overweight';
	} else {
		category = 'Obese';
		cssClass = 'bmi-obese';
	}
	return { bmi, category, cssClass };
}

app.post('/calculate-bmi', (req, res) => {
	const weight = parseFloat(req.body.weight);
	const heightCm = parseFloat(req.body.height);
	let resultHtml = '';
	let style = `
		<style>
			.bmi-result {
				margin-top: 20px;
				font-size: 1.2rem;
				font-weight: bold;
				padding: 12px;
				border-radius: 8px;
				display: inline-block;
			}
			.bmi-normal {
				background: #d4edda;
				color: #155724;
			}
			.bmi-overweight {
				background: #fff3cd;
				color: #856404;
			}
			.bmi-obese {
				background: #f8d7da;
				color: #721c24;
			}
			.bmi-underweight {
				background: #cce5ff;
				color: #004085;
			}
		</style>
	`;
	if (isNaN(weight) || isNaN(heightCm) || weight <= 0 || heightCm <= 0) {
		resultHtml = '<h2>Invalid input. Please enter positive numbers for weight and height.</h2>';
	} else {
		const { bmi, category, cssClass } = calculateBmiAndCategory(weight, heightCm);
		resultHtml = `<div class="bmi-result ${cssClass}">Your BMI is: ${bmi.toFixed(2)}<br>Category: ${category}</div>`;
	}
	res.send(`
		<!DOCTYPE html>
		<html lang="en">
		<head>
			<meta charset="UTF-8">
			<meta name="viewport" content="width=device-width, initial-scale=1.0">
			<title>BMI Result</title>
			${style}
		</head>
		<body>
			${resultHtml}
			<br><a href="/">Back</a>
		</body>
		</html>
	`);
});

const PORT = 3000;
app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
