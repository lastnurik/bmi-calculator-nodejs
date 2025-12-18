const express = require('express');
const path = require('path');
const router = express.Router();
const { calculateBmiAndCategory, recommendations } = require('./bmiLogic');

router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'bmi.html'));
});

router.post('/calculate-bmi', (req, res) => {
    const weight = parseFloat(req.body.weight);
    const heightCm = parseFloat(req.body.height);
    const waist = req.body.waist === '' || req.body.waist === undefined ? null : parseFloat(req.body.waist);
    const hip = req.body.hip === '' || req.body.hip === undefined ? null : parseFloat(req.body.hip);
    let resultHtml = '';
    let style = `
        <style>
            body {
                font-family: 'Segoe UI', Arial, sans-serif;
                background: linear-gradient(120deg, #f4f6f8 60%, #e3eafc 100%);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
            }
            .bmi-result {
                margin-top: 32px;
                font-size: 1.18rem;
                font-weight: 500;
                padding: 18px 24px;
                border-radius: 10px;
                display: inline-block;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                min-width: 320px;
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
            ul {
                margin-top: 12px;
                padding-left: 18px;
            }
            a {
                display: inline-block;
                margin-top: 24px;
                color: #007bff;
                text-decoration: none;
                font-weight: 500;
                border-radius: 4px;
                padding: 6px 14px;
                transition: background 0.2s;
            }
            a:hover {
                background: #e3eafc;
            }
        </style>
    `;
    if (
        isNaN(weight) || isNaN(heightCm) || weight <= 0 || heightCm <= 0 ||
        (waist !== null && waist < 0) || (hip !== null && hip < 0)
    ) {
        resultHtml = '<h2>Invalid input. Please enter valid positive numbers for required fields.</h2>';
    } else {
        const { bmi, category, cssClass } = calculateBmiAndCategory(weight, heightCm);
        const recs = recommendations[category] || [];
        let whtr = 'N/A';
        let whtrCategory = '';
        if (waist !== null) {
            whtr = (waist / heightCm).toFixed(2);
            const whtrVal = waist / heightCm;
            if (whtrVal < 0.4) whtrCategory = 'Extremely Slim';
            else if (whtrVal < 0.5) whtrCategory = 'Healthy';
            else if (whtrVal < 0.6) whtrCategory = 'Overweight';
            else whtrCategory = 'Very Overweight';
        } else {
            whtrCategory = 'N/A';
        }
        let hhtr = 'N/A';
        let hhtrCategory = '';
        if (hip !== null) {
            hhtr = (hip / heightCm).toFixed(2);
            const hhtrVal = hip / heightCm;
            if (hhtrVal < 0.45) hhtrCategory = 'Low';
            else if (hhtrVal < 0.55) hhtrCategory = 'Average';
            else if (hhtrVal < 0.65) hhtrCategory = 'High';
            else hhtrCategory = 'Very High';
        } else {
            hhtrCategory = 'N/A';
        }
        const bmiColorClass = cssClass;
        let whtrColorClass = '';
        if (whtrCategory === 'Healthy') whtrColorClass = 'bmi-normal';
        else if (whtrCategory === 'Overweight') whtrColorClass = 'bmi-overweight';
        else if (whtrCategory === 'Very Overweight') whtrColorClass = 'bmi-obese';
        else if (whtrCategory === 'Extremely Slim') whtrColorClass = 'bmi-underweight';
        else whtrColorClass = '';
        let hhtrColorClass = '';
        if (hhtrCategory === 'Average') hhtrColorClass = 'bmi-normal';
        else if (hhtrCategory === 'High') hhtrColorClass = 'bmi-overweight';
        else if (hhtrCategory === 'Very High') hhtrColorClass = 'bmi-obese';
        else if (hhtrCategory === 'Low') hhtrColorClass = 'bmi-underweight';
        else hhtrColorClass = '';

        resultHtml = `
            <div class="bmi-result ${bmiColorClass}" style="margin-bottom:18px;">
                <strong>BMI:</strong> ${bmi.toFixed(2)}<br>
                <strong>Category:</strong> ${category}
            </div>
            <div class="bmi-result ${whtrColorClass}" style="margin-bottom:18px;">
                <strong>Waist-to-Height Ratio (WHtR):</strong> ${whtr}<br>
                <strong>Category:</strong> ${whtrCategory}
            </div>
            <div class="bmi-result ${hhtrColorClass}">
                <strong>Hip-to-Height Ratio (HHtR):</strong> ${hhtr}<br>
                <strong>Category:</strong> ${hhtrCategory}
            </div>
            <ul style="margin-top:18px;">
                ${recs.map(r => `<li>${r}</li>`).join('')}
            </ul>
        `;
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
                <h2>Your Health Indices</h2>
                <div style="max-width: 600px; margin-bottom: 24px; background: #eef2f7; border-radius: 10px; padding: 18px 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
                    <h3>About the Results</h3>
                    <ul>
                        <li><strong>BMI</strong> (Body Mass Index) estimates your body fat based on weight and height.</li>
                        <ul style="margin-top:6px;">
                            <li><strong>Underweight:</strong> BMI &lt; 18.5</li>
                            <li><strong>Normal weight:</strong> 18.5 &le; BMI &lt; 24.9</li>
                            <li><strong>Overweight:</strong> 25 &le; BMI &lt; 29.9</li>
                            <li><strong>Obese:</strong> BMI &ge; 30</li>
                        </ul>
                        <li><strong>Waist-to-Height Ratio (WHtR)</strong> is a simple indicator of health risk based on waist circumference and height.</li>
                        <ul style="margin-top:6px;">
                            <li><strong>Extremely Slim:</strong> WHtR &lt; 0.4</li>
                            <li><strong>Healthy:</strong> 0.4 &le; WHtR &lt; 0.5</li>
                            <li><strong>Overweight:</strong> 0.5 &le; WHtR &lt; 0.6</li>
                            <li><strong>Very Overweight:</strong> WHtR &ge; 0.6</li>
                        </ul>
                        <li><strong>Hip-to-Height Ratio (HHtR)</strong> is another indicator for body composition based on hip circumference and height.</li>
                        <ul style="margin-top:6px;">
                            <li><strong>Low:</strong> HHtR &lt; 0.45</li>
                            <li><strong>Average:</strong> 0.45 &le; HHtR &lt; 0.55</li>
                            <li><strong>High:</strong> 0.55 &le; HHtR &lt; 0.65</li>
                            <li><strong>Very High:</strong> HHtR &ge; 0.65</li>
                        </ul>
                    </ul>
                    <p><em>Each colored box below shows your value and category for each index.</em></p>
                </div>
                ${resultHtml}
                <br><a href="/">Back</a>
            </body>
            </html>
        `);
});

module.exports = router;
