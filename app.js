#!/usr/bin/env node

/**
 * Object Detection CLI Application
 * 
 * This script allows you to perform object detection on images from the command line.
 * It uses the COCO-SSD pre-trained model to detect common objects.
 * 
 * Usage:
 *   node app.js <input_image_path> [output_image_path]
 * 
 * Example:
 *   node app.js samples/input.jpg samples/output.jpg
 */

const { process_image, load_model } = require('./object_detection');
const path = require('path');
const fs = require('fs');

// ANSI color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    red: '\x1b[31m',
    cyan: '\x1b[36m'
};

function printBanner() {
    console.log(colors.cyan + colors.bright);
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║        Object Detection System - SSD MobileNet        ║');
    console.log('║              Powered by TensorFlow.js                  ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log(colors.reset);
}

function printUsage() {
    console.log(colors.yellow + '\nUsage:' + colors.reset);
    console.log('  node app.js <input_image_path> [output_image_path]\n');
    console.log(colors.yellow + 'Examples:' + colors.reset);
    console.log('  node app.js samples/input.jpg');
    console.log('  node app.js samples/input.jpg samples/output.jpg');
    console.log('  node app.js public/uploads/photo.png public/results/detected.png\n');
}

function printResults(results) {
    console.log(colors.green + colors.bright + '\n✓ Detection Complete!' + colors.reset);
    console.log(colors.blue + '━'.repeat(60) + colors.reset);
    console.log(colors.bright + `Total Objects Detected: ${results.detections}` + colors.reset);
    console.log(colors.blue + '━'.repeat(60) + colors.reset);
    
    if (results.predictions.length > 0) {
        console.log(colors.yellow + '\nDetected Objects:' + colors.reset);
        results.predictions.forEach((pred, index) => {
            console.log(`  ${index + 1}. ${colors.bright}${pred.class}${colors.reset} - Confidence: ${colors.green}${pred.confidence}${colors.reset}`);
            console.log(`     Bounding Box: [x: ${pred.bbox[0]}, y: ${pred.bbox[1]}, width: ${pred.bbox[2]}, height: ${pred.bbox[3]}]`);
        });
    }
    
    console.log(colors.blue + '━'.repeat(60) + colors.reset);
    console.log(colors.green + `\n✓ Output saved to: ${colors.bright}${results.outputPath}${colors.reset}\n`);
}

async function main() {
    printBanner();
    
    // Parse command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
        printUsage();
        process.exit(0);
    }
    
    const inputPath = args[0];
    
    // Check if input file exists
    if (!fs.existsSync(inputPath)) {
        console.error(colors.red + `\n✗ Error: Input file not found: ${inputPath}` + colors.reset);
        printUsage();
        process.exit(1);
    }
    
    // Generate output path if not provided
    let outputPath = args[1];
    if (!outputPath) {
        const ext = path.extname(inputPath);
        const basename = path.basename(inputPath, ext);
        const dirname = path.dirname(inputPath);
        outputPath = path.join(dirname, `${basename}_detected${ext}`);
    }
    
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    console.log(colors.cyan + '\nInput Image:' + colors.reset, inputPath);
    console.log(colors.cyan + 'Output Image:' + colors.reset, outputPath);
    console.log();
    
    try {
        // Load model
        console.log(colors.yellow + '⏳ Loading model...' + colors.reset);
        await load_model();
        
        // Process image
        console.log(colors.yellow + '⏳ Processing image...' + colors.reset);
        const startTime = Date.now();
        const results = await process_image(inputPath, outputPath);
        const endTime = Date.now();
        
        // Print results
        printResults(results);
        console.log(colors.cyan + `Processing time: ${((endTime - startTime) / 1000).toFixed(2)}s` + colors.reset);
        
    } catch (error) {
        console.error(colors.red + '\n✗ Error:' + colors.reset, error.message);
        process.exit(1);
    }
}

// Run the application
if (require.main === module) {
    main().catch(error => {
        console.error(colors.red + '\n✗ Fatal Error:' + colors.reset, error);
        process.exit(1);
    });
}

module.exports = { main };
