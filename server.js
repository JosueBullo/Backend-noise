
// const dotenv = require('dotenv');
// dotenv.config();

// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const fs = require('fs');
// const path = require('path');

// const app = express();

// console.log('🔧 Starting server with debugging...');

// // ================== MONGODB CONNECTION ==================
// if (process.env.MONGO_URI) {
//     mongoose.connect(process.env.MONGO_URI, {
//         useNewUrlParser: true,
//         useUnifiedTopology: true,
//     }).catch(error => console.log('⚠️ MongoDB warning:', error.message));

//     const db = mongoose.connection;
//     db.on('error', (err) => console.log('❌ MongoDB error:', err.message));
//     db.once('open', () => console.log('✅ MongoDB Connected'));
// }

// // ================== MIDDLEWARE ==================
// app.use(cors());
// app.use(express.json());
// app.use('/uploads', express.static('uploads')); // Serve uploaded files

// // Simple request logging
// app.use((req, res, next) => {
//     console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
//     next();
// });

// // ================== ROOT ENDPOINT ==================
// app.get('/', (req, res) => {
//     res.json({
//         success: true,
//         message: 'Noise Report API',
//         timestamp: new Date().toISOString()
//     });
// });

// // ================== LOAD ROUTES WITH DEBUGGING ==================
// console.log('\n=== LOADING ROUTES ===');

// // 1️⃣ Auth routes
// try {
//     console.log('1. Loading auth routes...');
//     app.use('/auth', require('./routes/auth'));
//     console.log('✅ Auth routes loaded');
// } catch (err) {
//     console.log('❌ Auth routes failed:', err.message);
// }

// // 2️⃣ User routes
// try {
//     console.log('2. Loading user routes...');
//     app.use('/user', require('./routes/user'));
//     console.log('✅ User routes loaded');
// } catch (err) {
//     console.log('❌ User routes failed:', err.message);
// }

// // 3️⃣ Report routes
// try {
//     console.log('3. Loading report routes...');
//     app.use('/reports', require('./routes/reportRoute'));
//     console.log('✅ Report routes loaded');
// } catch (err) {
//     console.log('❌ Report routes failed:', err.message);
// }

// // 4️⃣ AI routes
// try {
//     console.log('4. Loading AI routes...');
//     const aiRoutes = require('./routes/aiRoutes'); // Your integrated AI routes
//     app.use('/api/ai', aiRoutes); // Mount at /api/ai
//     console.log('✅ AI routes loaded at /api/ai');
// } catch (err) {
//     console.log('❌ AI routes failed:', err.message);
//     console.log(err.stack);

//     // Minimal fallback AI routes
//     const aiRouter = express.Router();
//     aiRouter.get('/health', (req, res) => res.json({ success: true, message: 'AI fallback', timestamp: new Date().toISOString() }));
//     aiRouter.post('/analyze', (req, res) => res.json({ success: false, message: 'AI service not available', timestamp: new Date().toISOString() }));
//     app.use('/api/ai', aiRouter);
//     console.log('✅ Minimal AI fallback routes created at /api/ai');
// }

// // ================== CREATE UPLOADS DIR ==================
// const uploadDir = path.join(__dirname, 'uploads');
// if (!fs.existsSync(uploadDir)) {
//     fs.mkdirSync(uploadDir, { recursive: true });
//     console.log(`📁 Created uploads directory: ${uploadDir}`);
// }

// // ================== 404 HANDLER ==================
// app.use((req, res) => {
//     console.log(`❌ 404: ${req.method} ${req.url}`);
//     res.status(404).json({
//         success: false,
//         error: `Route ${req.url} not found`,
//         timestamp: new Date().toISOString()
//     });
// });

// // ================== ERROR HANDLER ==================
// app.use((err, req, res, next) => {
//     console.error('❌ Server error:', err.message);
//     console.error(err.stack);
//     res.status(500).json({
//         success: false,
//         message: 'Internal server error',
//         timestamp: new Date().toISOString()
//     });
// });

// // ================== START SERVER ==================
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//     console.log(`
// ========================================
// 🚀 SERVER STARTED SUCCESSFULLY
// ========================================
// 📡 Port: ${PORT}
// 🌐 Local: http://localhost:${PORT}
// ========================================
//     `);
// });


const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer'); // ✅ ADD THIS

const app = express();

console.log('🔧 Starting server with debugging...');

// ================== MONGODB CONNECTION ==================
if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    }).catch(error => console.log('⚠️ MongoDB warning:', error.message));

    const db = mongoose.connection;
    db.on('error', (err) => console.log('❌ MongoDB error:', err.message));
    db.once('open', () => console.log('✅ MongoDB Connected'));
}

// ================== MIDDLEWARE ==================
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// Increase payload limits for file uploads
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Simple request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// ================== MULTER CONFIGURATION FOR MULTIPLE FILES ==================
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        // Create unique filename with original extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

// File filter function
const fileFilter = (req, file, cb) => {
    // Accept audio and video files
    if (file.mimetype.startsWith('audio/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Only audio and video files are allowed!'), false);
    }
};

// Configure multer for multiple file uploads
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB per file
        files: 10 // Maximum 10 files per request
    },
    fileFilter: fileFilter
});

// Make multer available to routes
app.locals.upload = upload;

// ================== ROOT ENDPOINT ==================
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Noise Report API',
        timestamp: new Date().toISOString(),
        features: {
            multiFileUpload: true,
            maxFiles: 10,
            maxFileSize: '100MB',
            supportedFormats: ['audio/*', 'video/*']
        }
    });
});

// ================== HEALTH CHECK ENDPOINT ==================
app.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        uploadDir: fs.existsSync(path.join(__dirname, 'uploads')) ? 'ready' : 'missing',
        timestamp: new Date().toISOString()
    });
});

// ================== LOAD ROUTES WITH DEBUGGING ==================
console.log('\n=== LOADING ROUTES ===');

// 1️⃣ Auth routes
try {
    console.log('1. Loading auth routes...');
    app.use('/auth', require('./routes/auth'));
    console.log('✅ Auth routes loaded');
} catch (err) {
    console.log('❌ Auth routes failed:', err.message);
}

// 2️⃣ User routes
try {
    console.log('2. Loading user routes...');
    app.use('/user', require('./routes/user'));
    console.log('✅ User routes loaded');
} catch (err) {
    console.log('❌ User routes failed:', err.message);
}

// 3️⃣ Report routes - THIS NEEDS TO BE UPDATED FOR MULTI-FILE SUPPORT
try {
    console.log('3. Loading report routes...');
    // Pass the upload middleware to the route
    const reportRoute = require('./routes/reportRoute');
    // If your reportRoute exports a function that accepts upload, use it like:
    // app.use('/reports', reportRoute(upload));
    // Otherwise, you'll need to update reportRoute.js separately
    app.use('/reports', reportRoute);
    console.log('✅ Report routes loaded');
} catch (err) {
    console.log('❌ Report routes failed:', err.message);
}

// 4️⃣ AI routes
try {
    console.log('4. Loading AI routes...');
    const aiRoutes = require('./routes/aiRoutes');
    app.use('/api/ai', aiRoutes);
    console.log('✅ AI routes loaded at /api/ai');
} catch (err) {
    console.log('❌ AI routes failed:', err.message);
    console.log(err.stack);

    // Enhanced fallback AI routes
    const aiRouter = express.Router();
    aiRouter.get('/health', (req, res) => res.json({ 
        success: true, 
        message: 'AI fallback service',
        status: 'degraded',
        timestamp: new Date().toISOString() 
    }));
    
    aiRouter.post('/analyze', upload.single('audio'), (req, res) => {
        console.log('Fallback AI analyze called');
        res.json({ 
            success: false, 
            message: 'AI service not available',
            fallback: true,
            fileReceived: !!req.file,
            timestamp: new Date().toISOString() 
        });
    });
    
    app.use('/api/ai', aiRouter);
    console.log('✅ Enhanced AI fallback routes created at /api/ai');
}

// ================== CREATE UPLOADS DIR ==================
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Created uploads directory: ${uploadDir}`);
} else {
    console.log(`📁 Uploads directory exists: ${uploadDir}`);
}

// ================== 404 HANDLER ==================
app.use((req, res) => {
    console.log(`❌ 404: ${req.method} ${req.url}`);
    res.status(404).json({
        success: false,
        error: `Route ${req.url} not found`,
        timestamp: new Date().toISOString()
    });
});

// ================== ERROR HANDLER ==================
app.use((err, req, res, next) => {
    console.error('❌ Server error:', err.message);
    console.error(err.stack);
    
    // Handle multer errors specifically
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File too large. Maximum size is 100MB.',
                code: err.code
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                error: 'Too many files. Maximum is 10 files.',
                code: err.code
            });
        }
    }
    
    res.status(500).json({
        success: false,
        message: err.message || 'Internal server error',
        timestamp: new Date().toISOString()
    });
});

// ================== START SERVER ==================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
========================================
🚀 SERVER STARTED SUCCESSFULLY
========================================
📡 Port: ${PORT}
🌐 Local: http://localhost:${PORT}
📁 Upload directory: ${uploadDir}
📎 Multi-file upload: Enabled (max 10 files, 100MB each)
========================================
    `);
});