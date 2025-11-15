# Object Detection System Using SSD and TensorFlow

A simple and efficient Object Detection System that can detect multiple objects in images using a pre-trained SSD (Single Shot Detector) MobileNet model with TensorFlow.js.

## 📋 Table of Contents
- [What is Object Detection?](#what-is-object-detection)
- [How SSD Works](#how-ssd-works)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
  - [CLI Usage](#cli-usage)
  - [Web Interface](#web-interface)
  - [API Usage](#api-usage)
- [Project Structure](#project-structure)
- [Supported Objects](#supported-objects)
- [Technical Details](#technical-details)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

---

## 🔍 What is Object Detection?

Object Detection is a computer vision technique that identifies and locates objects within an image or video. Unlike simple image classification (which only tells you what's in an image), object detection tells you:

1. **What** objects are present (classification)
2. **Where** they are located (localization with bounding boxes)
3. **How confident** the model is about each detection

### Real-world Applications:
- **Autonomous Vehicles**: Detecting pedestrians, vehicles, traffic signs
- **Security Systems**: Identifying people, suspicious objects
- **Retail**: Inventory management, customer behavior analysis
- **Healthcare**: Medical image analysis, tumor detection
- **Manufacturing**: Quality control, defect detection

---

## 🧠 How SSD Works

**SSD (Single Shot Detector)** is a fast and efficient object detection algorithm that detects objects in a single forward pass through the network.

### Key Concepts:

1. **Single Shot Detection**
   - Unlike two-stage detectors (like R-CNN), SSD performs detection in one pass
   - This makes it much faster, suitable for real-time applications

2. **Multi-scale Feature Maps**
   - SSD uses multiple feature maps at different scales
   - Allows detection of both small and large objects effectively

3. **Default Boxes (Anchors)**
   - Pre-defined bounding boxes of various sizes and aspect ratios
   - The network predicts adjustments to these boxes

4. **MobileNet Backbone**
   - Uses MobileNet as the base network for feature extraction
   - Optimized for mobile and embedded devices
   - Balances accuracy and speed

### SSD Architecture Flow:
```
Input Image → MobileNet Feature Extractor → Multi-scale Feature Maps 
→ Detection Heads → Non-Maximum Suppression → Final Detections
```

### Why SSD MobileNet?
- ✅ **Fast**: Real-time detection on CPU
- ✅ **Lightweight**: Small model size (~20MB)
- ✅ **Accurate**: Good balance between speed and accuracy
- ✅ **Pre-trained**: Trained on COCO dataset (80+ object classes)

---

## ✨ Features

- 🎯 Detect 80+ common objects (person, car, laptop, phone, etc.)
- 📦 Pre-trained COCO-SSD MobileNet model (no training required)
- 🖼️ Draw bounding boxes with labels and confidence scores
- 💻 CLI tool for batch processing
- 🌐 Web interface for easy image upload
- 🔌 REST API for integration with other applications
- 📊 Detailed detection results with confidence scores
- 🎨 Color-coded bounding boxes for different objects

---

## 📦 Prerequisites

- **Node.js**: Version 14 or higher
- **npm**: Node package manager
- **Operating System**: Linux, macOS, or Windows

---

## 🚀 Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd /path/to/project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

   This will install:
   - `@tensorflow/tfjs-node` - TensorFlow for Node.js
   - `@tensorflow-models/coco-ssd` - Pre-trained SSD model
   - `canvas` - Image manipulation library
   - `multer` - File upload handling
   - `express` - Web server framework

3. **Verify installation**
   ```bash
   node -e "console.log('Installation successful!')"
   ```

---

## 📖 Usage

### CLI Usage

The CLI tool allows you to process images from the command line.

**Basic Usage:**
```bash
node app.js <input_image_path> [output_image_path]
```

**Examples:**

1. **Detect objects and save with auto-generated name:**
   ```bash
   node app.js samples/input.jpg
   ```
   Output: `samples/input_detected.jpg`

2. **Specify custom output path:**
   ```bash
   node app.js samples/input.jpg samples/output.jpg
   ```

3. **Process uploaded image:**
   ```bash
   node app.js public/uploads/photo.png public/results/detected.png
   ```

**CLI Output:**
```
╔════════════════════════════════════════════════════════╗
║        Object Detection System - SSD MobileNet        ║
║              Powered by TensorFlow.js                  ║
╚════════════════════════════════════════════════════════╝

Input Image: samples/input.jpg
Output Image: samples/input_detected.jpg

⏳ Loading model...
Model loaded successfully!
⏳ Processing image...
Loading image: samples/input.jpg
Detecting objects...
Found 3 objects

✓ Detection Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Objects Detected: 3
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Detected Objects:
  1. person - Confidence: 95.2%
     Bounding Box: [x: 120, y: 50, width: 200, height: 400]
  2. laptop - Confidence: 89.7%
     Bounding Box: [x: 300, y: 250, width: 180, height: 120]
  3. cup - Confidence: 76.3%
     Bounding Box: [x: 450, y: 300, width: 60, height: 80]

✓ Output saved to: samples/input_detected.jpg

Processing time: 2.34s
```

---

### Web Interface

The web interface provides an easy-to-use GUI for uploading and detecting objects.

**Starting the Server:**
```bash
npm start
```

**Accessing the Interface:**
1. Open your browser
2. Navigate to: `http://localhost:3000/object_detection.html`

**Using the Interface:**
1. Click the upload area or drag and drop an image
2. Click "Detect Objects" button
3. View results with:
   - Original and detected images side-by-side
   - List of detected objects with confidence scores
   - Statistics (number of objects, image dimensions)

---

### API Usage

The REST API allows integration with other applications.

**Endpoint: Upload and Detect**

```http
POST /api/detect
Content-Type: multipart/form-data

Body: image file
```

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/api/detect \
  -F "image=@samples/input.jpg"
```

**Example using JavaScript (fetch):**
```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);

const response = await fetch('http://localhost:3000/api/detect', {
    method: 'POST',
    body: formData
});

const data = await response.json();
console.log(data);
```

**Response Format:**
```json
{
  "success": true,
  "message": "Object detection completed",
  "detections": 3,
  "predictions": [
    {
      "class": "person",
      "confidence": "95.2%",
      "bbox": [120, 50, 200, 400]
    },
    {
      "class": "laptop",
      "confidence": "89.7%",
      "bbox": [300, 250, 180, 120]
    },
    {
      "class": "cup",
      "confidence": "76.3%",
      "bbox": [450, 300, 60, 80]
    }
  ],
  "inputImage": "/public/uploads/upload-1234567890.jpg",
  "outputImage": "/public/results/result-1234567890.jpg",
  "imageWidth": 800,
  "imageHeight": 600
}
```

**Endpoint: Get Detection History**

```http
GET /api/detections
```

Returns list of all processed images.

---

## 📁 Project Structure

```
project/
├── app.js                          # CLI application
├── object_detection.js             # Core detection functions
├── server.js                       # Express server with API
├── object_detection.html           # Web interface
├── package.json                    # Dependencies
├── README_OBJECT_DETECTION.md      # This file
├── public/
│   ├── uploads/                    # Uploaded images
│   └── results/                    # Processed images with detections
└── samples/                        # Sample input/output images
```

### Core Functions (object_detection.js)

1. **`load_model()`**
   - Loads the pre-trained COCO-SSD model
   - Returns: Promise<Model>

2. **`detect_objects(imagePath)`**
   - Detects objects in an image
   - Parameters: Path to input image
   - Returns: Array of predictions with bbox, class, score

3. **`draw_boxes(imagePath, predictions, outputPath)`**
   - Draws bounding boxes on the image
   - Parameters: Input path, predictions, output path
   - Returns: Path to output image

4. **`process_image(inputPath, outputPath)`**
   - Complete pipeline: detect + draw
   - Parameters: Input and output paths
   - Returns: Detection results object

---

## 🎯 Supported Objects

The COCO-SSD model can detect 80 different object classes:

### Common Objects:
- **People**: person
- **Vehicles**: bicycle, car, motorcycle, airplane, bus, train, truck, boat
- **Animals**: bird, cat, dog, horse, sheep, cow, elephant, bear, zebra, giraffe
- **Furniture**: chair, couch, bed, dining table
- **Electronics**: laptop, mouse, keyboard, cell phone, microwave, oven, toaster, refrigerator, TV
- **Kitchen**: bottle, wine glass, cup, fork, knife, spoon, bowl
- **Sports**: sports ball, baseball bat, baseball glove, skateboard, surfboard, tennis racket
- **Indoor**: book, clock, vase, scissors, teddy bear, hair drier, toothbrush
- **Food**: banana, apple, sandwich, orange, broccoli, carrot, hot dog, pizza, donut, cake

[Full list of 80 classes available in COCO dataset]

---

## 🔧 Technical Details

### Model Information:
- **Architecture**: SSD (Single Shot Detector)
- **Backbone**: MobileNet V2
- **Training Dataset**: COCO (Common Objects in Context)
- **Number of Classes**: 80
- **Model Size**: ~20MB
- **Input Size**: Variable (automatically resized)
- **Framework**: TensorFlow.js

### Performance:
- **CPU Detection Time**: 1-3 seconds per image (depends on image size)
- **GPU Detection Time**: 0.5-1 second per image (if GPU available)
- **Accuracy**: ~70-80% mAP on COCO dataset
- **Confidence Threshold**: 50% (default)

### Image Requirements:
- **Formats**: JPG, JPEG, PNG, GIF, BMP
- **Max Size**: 10MB (configurable)
- **Recommended Resolution**: 640x480 to 1920x1080

---

## 📸 Examples

### Example 1: Office Scene
**Input**: Image with person, laptop, mouse, keyboard
**Output**: 
- person: 94.5%
- laptop: 91.2%
- mouse: 78.6%
- keyboard: 82.3%

### Example 2: Street Scene
**Input**: Image with cars, people, traffic lights
**Output**:
- car: 96.8%
- car: 93.2%
- person: 89.7%
- traffic light: 85.4%

### Example 3: Kitchen Scene
**Input**: Image with bottles, cups, bowls
**Output**:
- bottle: 88.9%
- cup: 84.2%
- bowl: 79.5%

---

## 🐛 Troubleshooting

### Issue: Model loading fails
**Solution**: 
- Check internet connection (model downloads on first use)
- Ensure sufficient disk space (~50MB)
- Try clearing npm cache: `npm cache clean --force`

### Issue: "Cannot find module" error
**Solution**:
```bash
npm install
```

### Issue: Image processing is slow
**Solution**:
- Reduce image size before processing
- Use smaller images (< 1920x1080)
- Consider using GPU acceleration (requires CUDA setup)

### Issue: Low detection accuracy
**Solution**:
- Ensure good lighting in images
- Use higher resolution images
- Objects should be clearly visible
- Model works best with COCO dataset objects

### Issue: Server won't start
**Solution**:
- Check if port 3000 is available
- Kill any process using port 3000:
  ```bash
  lsof -ti:3000 | xargs kill -9
  ```
- Or change port in server.js

### Issue: CORS errors in browser
**Solution**:
- Ensure server is running
- Check that you're accessing via `http://localhost:3000`
- CORS is already enabled in server.js

---

## 🎓 Educational Value

This project demonstrates:

1. **Computer Vision Fundamentals**
   - Object detection concepts
   - Bounding box representation
   - Confidence scores and thresholds

2. **Deep Learning**
   - Pre-trained model usage
   - Transfer learning concepts
   - Neural network inference

3. **Software Engineering**
   - Modular code design
   - API development
   - Full-stack application structure

4. **Practical Skills**
   - TensorFlow.js usage
   - Image processing with Canvas
   - REST API development
   - Web interface design

---

## 📚 Further Learning

### Recommended Resources:
- [TensorFlow.js Documentation](https://www.tensorflow.org/js)
- [COCO Dataset](https://cocodataset.org/)
- [SSD Paper](https://arxiv.org/abs/1512.02325)
- [MobileNet Paper](https://arxiv.org/abs/1704.04861)

### Next Steps:
1. Fine-tune the model on custom dataset
2. Add video detection support
3. Implement real-time webcam detection
4. Deploy to cloud (AWS, Azure, GCP)
5. Create mobile app version

---

## 📄 License

This project uses open-source libraries and pre-trained models:
- TensorFlow.js: Apache 2.0 License
- COCO-SSD Model: Apache 2.0 License

---

## 👥 Contributing

Suitable for 3rd-year CSE mini-project. Feel free to extend with:
- Additional models (YOLO, Faster R-CNN)
- Custom training pipeline
- Real-time video detection
- Mobile app integration
- Cloud deployment

---

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review TensorFlow.js documentation
3. Check GitHub issues for similar problems

---

**Built with ❤️ using TensorFlow.js and Node.js**

*Last Updated: November 2025*
