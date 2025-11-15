const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// Create a simple test image with shapes
const canvas = createCanvas(800, 600);
const ctx = canvas.getContext('2d');

// Background
ctx.fillStyle = '#f0f0f0';
ctx.fillRect(0, 0, 800, 600);

// Draw some simple shapes to simulate objects
// Person-like shape
ctx.fillStyle = '#FFB6C1';
ctx.beginPath();
ctx.arc(150, 150, 40, 0, Math.PI * 2); // Head
ctx.fill();
ctx.fillRect(130, 190, 40, 80); // Body
ctx.fillRect(110, 200, 20, 60); // Left arm
ctx.fillRect(170, 200, 20, 60); // Right arm
ctx.fillRect(130, 270, 15, 60); // Left leg
ctx.fillRect(155, 270, 15, 60); // Right leg

// Laptop-like shape
ctx.fillStyle = '#4A90E2';
ctx.fillRect(400, 250, 200, 120); // Screen
ctx.fillStyle = '#333';
ctx.fillRect(380, 370, 240, 15); // Keyboard base

// Cup-like shape
ctx.fillStyle = '#FF6B6B';
ctx.fillRect(600, 300, 60, 80);
ctx.fillRect(660, 320, 20, 40); // Handle

// Book-like shape
ctx.fillStyle = '#51CF66';
ctx.fillRect(250, 400, 120, 150);
ctx.fillStyle = '#333';
ctx.font = 'bold 20px Arial';
ctx.fillText('BOOK', 270, 480);

// Add some text
ctx.fillStyle = '#333';
ctx.font = 'bold 24px Arial';
ctx.fillText('Test Image for Object Detection', 200, 50);

// Save the image
const buffer = canvas.toBuffer('image/png');
const outputPath = path.join(__dirname, 'samples', 'test_input.jpg');
fs.writeFileSync(outputPath, buffer);

console.log(`Test image created: ${outputPath}`);
