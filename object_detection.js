const tf = require('@tensorflow/tfjs-node');
const cocoSsd = require('@tensorflow-models/coco-ssd');
const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');

let model = null;

/**
 * Load the pre-trained COCO-SSD model
 * @returns {Promise<Object>} The loaded model
 */
async function load_model() {
    if (model) {
        console.log('Model already loaded');
        return model;
    }
    
    console.log('Loading COCO-SSD model...');
    try {
        model = await cocoSsd.load({
            base: 'mobilenet_v2' // Using MobileNet V2 as base
        });
        console.log('Model loaded successfully!');
        return model;
    } catch (error) {
        console.error('Error loading model:', error);
        throw error;
    }
}

/**
 * Detect objects in an image
 * @param {string} imagePath - Path to the input image
 * @returns {Promise<Array>} Array of detected objects with bbox, class, and score
 */
async function detect_objects(imagePath) {
    try {
        // Ensure model is loaded
        if (!model) {
            await load_model();
        }
        
        // Load the image
        console.log(`Loading image: ${imagePath}`);
        const img = await loadImage(imagePath);
        
        // Convert image to tensor
        const canvas = createCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        // Perform detection
        console.log('Detecting objects...');
        const predictions = await model.detect(canvas);
        
        console.log(`Found ${predictions.length} objects`);
        return {
            predictions,
            imageWidth: img.width,
            imageHeight: img.height
        };
    } catch (error) {
        console.error('Error detecting objects:', error);
        throw error;
    }
}

/**
 * Draw bounding boxes on the image with labels and confidence scores
 * @param {string} imagePath - Path to the input image
 * @param {Array} predictions - Array of predictions from detect_objects
 * @param {string} outputPath - Path to save the output image
 * @returns {Promise<string>} Path to the output image
 */
async function draw_boxes(imagePath, predictions, outputPath) {
    try {
        // Load the original image
        const img = await loadImage(imagePath);
        
        // Create canvas
        const canvas = createCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        
        // Draw the original image
        ctx.drawImage(img, 0, 0);
        
        // Set drawing styles
        ctx.lineWidth = 3;
        ctx.font = 'bold 18px Arial';
        
        // Colors for different object classes
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
            '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788'
        ];
        
        // Draw each detection
        predictions.forEach((prediction, index) => {
            const [x, y, width, height] = prediction.bbox;
            const label = prediction.class;
            const score = (prediction.score * 100).toFixed(1);
            
            // Select color based on index
            const color = colors[index % colors.length];
            
            // Draw bounding box
            ctx.strokeStyle = color;
            ctx.strokeRect(x, y, width, height);
            
            // Prepare label text
            const text = `${label} ${score}%`;
            const textMetrics = ctx.measureText(text);
            const textHeight = 24;
            
            // Draw label background
            ctx.fillStyle = color;
            ctx.fillRect(x, y - textHeight, textMetrics.width + 10, textHeight);
            
            // Draw label text
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(text, x + 5, y - 6);
            
            console.log(`  - ${label}: ${score}% confidence at [${x.toFixed(0)}, ${y.toFixed(0)}, ${width.toFixed(0)}, ${height.toFixed(0)}]`);
        });
        
        // Save the output image
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(outputPath, buffer);
        
        console.log(`Output saved to: ${outputPath}`);
        return outputPath;
    } catch (error) {
        console.error('Error drawing boxes:', error);
        throw error;
    }
}

/**
 * Process an image: detect objects and draw bounding boxes
 * @param {string} inputPath - Path to input image
 * @param {string} outputPath - Path to save output image
 * @returns {Promise<Object>} Detection results and output path
 */
async function process_image(inputPath, outputPath) {
    try {
        // Detect objects
        const { predictions, imageWidth, imageHeight } = await detect_objects(inputPath);
        
        // Draw boxes on image
        await draw_boxes(inputPath, predictions, outputPath);
        
        return {
            success: true,
            detections: predictions.length,
            predictions: predictions.map(p => ({
                class: p.class,
                confidence: (p.score * 100).toFixed(1) + '%',
                bbox: p.bbox.map(v => Math.round(v))
            })),
            imageWidth,
            imageHeight,
            outputPath
        };
    } catch (error) {
        console.error('Error processing image:', error);
        throw error;
    }
}

module.exports = {
    load_model,
    detect_objects,
    draw_boxes,
    process_image
};
