const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const dbService = require('./db-connection');
const { process_image, load_model } = require('./object_detection');

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'upload-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|gif|bmp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

// Load object detection model on startup
load_model().catch(err => {
    console.error('Failed to load object detection model:', err);
});

// API Endpoints

// Authentication
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await dbService.getUserCredentials(username);
        
        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        res.json({ success: true, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Train Operations
app.get('/api/trains', async (req, res) => {
    try {
        const { from, to } = req.query;
        let trains;
        
        if (from && to) {
            trains = await dbService.getTrainsBetweenStations(from, to);
        } else {
            trains = await dbService.read('Train');
        }
        
        res.json(trains);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/trains', async (req, res) => {
    try {
        const newTrain = await dbService.create('Train', req.body);
        res.status(201).json(newTrain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/trains/:id', async (req, res) => {
    try {
        const updatedTrain = await dbService.update('Train', req.params.id, req.body);
        res.json(updatedTrain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Station Operations
app.get('/api/stations', async (req, res) => {
    try {
        const stations = await dbService.read('Station');
        res.json(stations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/stations', async (req, res) => {
    try {
        const newStation = await dbService.create('Station', req.body);
        res.status(201).json(newStation);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Booking Operations
app.post('/api/bookings', async (req, res) => {
    try {
        const { reservation, passengers, payment } = req.body;
        const booking = await dbService.createReservation(reservation, passengers, payment);
        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/bookings/:pnr', async (req, res) => {
    try {
        const pnr = req.params.pnr;
        const reservation = await dbService.read('Ticket_reservation').find(r => r.PNR_no == pnr);
        
        if (!reservation) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        const passengers = await dbService.read('PAX_info').filter(p => p.PNR_no == pnr);
        const payment = await dbService.read('Pay_info').find(p => p.PNR_no == pnr);
        
        res.json({ reservation, passengers, payment });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Object Detection API Endpoints

// Upload and detect objects in an image
app.post('/api/detect', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file uploaded' });
        }
        
        const inputPath = req.file.path;
        const outputFilename = 'result-' + path.basename(req.file.filename);
        const outputPath = path.join(__dirname, 'public', 'results', outputFilename);
        
        // Ensure results directory exists
        const resultsDir = path.join(__dirname, 'public', 'results');
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        
        // Process the image
        const results = await process_image(inputPath, outputPath);
        
        res.json({
            success: true,
            message: 'Object detection completed',
            detections: results.detections,
            predictions: results.predictions,
            inputImage: `/public/uploads/${path.basename(inputPath)}`,
            outputImage: `/public/results/${outputFilename}`,
            imageWidth: results.imageWidth,
            imageHeight: results.imageHeight
        });
        
    } catch (error) {
        console.error('Detection error:', error);
        res.status(500).json({ 
            error: 'Object detection failed', 
            message: error.message 
        });
    }
});

// Get list of processed images
app.get('/api/detections', (req, res) => {
    try {
        const resultsDir = path.join(__dirname, 'public', 'results');
        
        if (!fs.existsSync(resultsDir)) {
            return res.json({ images: [] });
        }
        
        const files = fs.readdirSync(resultsDir)
            .filter(file => /\.(jpg|jpeg|png|gif|bmp)$/i.test(file))
            .map(file => ({
                filename: file,
                url: `/public/results/${file}`,
                timestamp: fs.statSync(path.join(resultsDir, file)).mtime
            }))
            .sort((a, b) => b.timestamp - a.timestamp);
        
        res.json({ images: files });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
    console.error('Server failed to start:', err);
});