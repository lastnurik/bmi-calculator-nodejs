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

const recommendations = {
    'Underweight': [
        'Increase calorie intake with healthy foods.',
        'Include strength training to build muscle.',
        'Consult a nutritionist for a balanced diet.'
    ],
    'Normal weight': [
        'Maintain a balanced diet and regular exercise.',
        'Continue healthy lifestyle habits.',
        'Monitor your BMI periodically.'
    ],
    'Overweight': [
        'Reduce intake of sugary and fatty foods.',
        'Increase physical activity.',
        'Consider consulting a healthcare provider.'
    ],
    'Obese': [
        'Adopt a low-calorie, nutrient-rich diet.',
        'Engage in regular physical activity.',
        'Seek medical advice for weight management.'
    ]
};

module.exports = { calculateBmiAndCategory, recommendations };
