  // const express = require("express");
  // const multer = require("multer");
  // const { v2: cloudinary } = require("cloudinary");
  // const { CloudinaryStorage } = require("multer-storage-cloudinary");
  // const NoiseReport = require("../models/Report");

  // const router = express.Router();

  // // ------------------------------
  // // Cloudinary Config
  // // ------------------------------
  // cloudinary.config({
  //   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  //   api_key: process.env.CLOUDINARY_API_KEY,
  //   api_secret: process.env.CLOUDINARY_API_SECRET,
  // });

  // // Cloudinary Storage
  // const storage = new CloudinaryStorage({
  //   cloudinary,
  //   params: async (req, file) => ({
  //     folder: "noise_reports",
  //     resource_type: "auto",
  //     public_id: `${Date.now()}-${file.originalname}`,
  //   }),
  // });

  // const upload = multer({ storage });

  // // ------------------------------
  // // Helper: Admin Auto-Response Text
  // // ------------------------------
  // const generateAdminResponse = (noiseLevel, consecutiveDays, status) => {
  //   if (noiseLevel === "red") {
  //     if (status === "resolved")
  //       return "Your noise complaint has been resolved. Appropriate action has been taken by the barangay.";
  //     if (consecutiveDays >= 3)
  //       return "The noise has been reported for 3 consecutive days. A barangay officer has been assigned to take action.";
  //     return `Report received. Monitoring ongoing. Day ${consecutiveDays} of 3 for RED noise.`;
  //   }

  //   if (noiseLevel === "yellow") {
  //     if (status === "resolved")
  //       return "Your noise complaint has been resolved. The barangay has addressed the issue.";
  //     if (consecutiveDays >= 5)
  //       return "Noise reported for 5 days. A barangay officer will take action.";
  //     return `Report logged. Monitoring continues. Day ${consecutiveDays} of 5 for YELLOW noise.`;
  //   }

  //   if (noiseLevel === "green") {
  //     if (status === "resolved")
  //       return "Advice has been provided. This report is now resolved.";
  //     return "Minor noise disturbance recorded. Barangay suggests communication with neighbors.";
  //   }

  //   return "";
  // };

  // // =======================================================================
  // // ✅ POST: CREATE NEW NOISE REPORT
  // // =======================================================================
  // router.post("/new-report", upload.single("media"), async (req, res) => {
  //   try {
  //     const { userId, reason, comment, mediaType, noiseLevel } = req.body;

  //     if (!userId) return res.status(400).json({ message: "User ID is required." });
  //     if (!reason) return res.status(400).json({ message: "Reason is required." });
  //     if (!req.file) return res.status(400).json({ message: "Media is required." });

  //     // Validate noise level
  //     if (!["red", "yellow", "green"].includes(noiseLevel)) {
  //       return res.status(400).json({ message: "Invalid noise level." });
  //     }

  //     // Parse location safely
  //     let parsedLocation = null;
  //     if (req.body.location) {
  //       try {
  //         parsedLocation = JSON.parse(req.body.location);
  //       } catch {
  //         return res.status(400).json({ message: "Invalid location format." });
  //       }
  //     }

  //     // ❗❗ IMPORTANT CHANGE:
  //     // No more auto consecutive-day logic.
  //     // No more auto status change.
  //     // Every new report = status: "pending"

  //     const newReport = new NoiseReport({
  //       userId,
  //       mediaUrl: req.file.path,
  //       mediaType,
  //       reason,
  //       comment,
  //       location: parsedLocation,
  //       geoLocation: parsedLocation
  //         ? {
  //             type: "Point",
  //             coordinates: [parsedLocation.longitude, parsedLocation.latitude],
  //           }
  //         : undefined,
  //       noiseLevel,
        
  //       // Default status
  //       status: "pending",

  //       // No admin actions until admin responds
  //       adminActions: [],
  //     });

  //     await newReport.save();

  //     res.status(201).json({
  //       message: "Noise report submitted and awaiting admin review.",
  //       report: newReport,
  //     });

  //   } catch (error) {
  //     console.error("❌ Error saving report:", error);
  //     res.status(500).json({ message: "Error saving report", error: error.message });
  //   }
  // });


  // // =======================================================================
  // // ✅ GET: ALL REPORTS
  // // =======================================================================
  // router.get("/get-report", async (req, res) => {
  //   try {
  //     const reports = await NoiseReport.find().sort({ createdAt: -1 });
  //     res.json(reports);
  //   } catch (error) {
  //     console.error("❌ Error fetching reports:", error);
  //     res.status(500).json({ message: "Error fetching reports" });
  //   }
  // });

  // // =======================================================================
  // // ✅ GET: MAP DATA (CLUSTERING)
  // // =======================================================================
  // router.get("/map-data", async (req, res) => {
  //   try {
  //     const result = await NoiseReport.aggregate([
  //       {
  //         $match: {
  //           "geoLocation.coordinates": { $exists: true },
  //         },
  //       },
  //       {
  //         $group: {
  //           _id: {
  //             lng: { $arrayElemAt: ["$geoLocation.coordinates", 0] },
  //             lat: { $arrayElemAt: ["$geoLocation.coordinates", 1] },
  //           },
  //           count: { $sum: 1 },
  //         },
  //       },
  //       {
  //         $project: {
  //           _id: 0,
  //           coordinates: ["$_id.lng", "$_id.lat"],
  //           count: 1,
  //         },
  //       },
  //     ]);

  //     res.json(result);
  //   } catch (err) {
  //     console.error("❌ Map data error:", err);
  //     res.status(500).json({ error: "Server error" });
  //   }
  // });

  // // =======================================================================
  // // ⭐ GET: SINGLE USER — FETCH OWN REPORTS
  // // =======================================================================
  // router.get("/get-user-report/:userId", async (req, res) => {
  //   try {
  //     const reports = await NoiseReport.find({ userId: req.params.userId }).sort({
  //       createdAt: -1,
  //     });

  //     res.json({
  //       message: "User reports fetched.",
  //       count: reports.length,
  //       reports,
  //     });
  //   } catch (err) {
  //     console.error("❌ Error fetching user reports:", err);
  //     res.status(500).json({ message: "Server error" });
  //   }
  // });


  // router.put("/update-status/:reportId", async (req, res) => {
  //   try {
  //     const { reportId } = req.params;
  //     const { status } = req.body;

  //     if (!["monitoring", "action_required", "resolved"].includes(status)) {
  //       return res.status(400).json({ message: "Invalid status value." });
  //     }

  //     const updatedReport = await NoiseReport.findByIdAndUpdate(
  //       reportId,
  //       { 
  //         status,
  //         updatedAt: Date.now()
  //       },
  //       { new: true }
  //     );

  //     if (!updatedReport) {
  //       return res.status(404).json({ message: "Report not found." });
  //     }

  //     res.status(200).json({
  //       message: "Status updated successfully",
  //       report: updatedReport,
  //     });
  //   } catch (error) {
  //     console.error("❌ Error updating status:", error);
  //     res.status(500).json({ message: "Error updating status", error: error.message });
  //   }
  // });


  // router.get("/total-reports", async (req, res) => {
  //   try {
  //     const total = await NoiseReport.countDocuments();
  //     res.json({ totalReports: total });
  //   } catch (error) {
  //     console.error("❌ Error counting reports:", error);
  //     res.status(500).json({ message: "Error counting reports" });
  //   }
  // });

  // module.exports = router;


//   const express = require("express");
// const multer = require("multer");
// const { v2: cloudinary } = require("cloudinary");
// const { CloudinaryStorage } = require("multer-storage-cloudinary");
// const NoiseReport = require("../models/Report");

// const router = express.Router();

// // ------------------------------
// // Cloudinary Config
// // ------------------------------
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Cloudinary Storage for multiple files
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => ({
//     folder: "noise_reports",
//     resource_type: "auto",
//     public_id: `${Date.now()}-${file.originalname}`,
//   }),
// });

// // Configure multer for multiple file uploads (max 10 files)
// const upload = multer({ 
//   storage,
//   limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit per file
// });

// // ------------------------------
// // Helper: Admin Auto-Response Text
// // ------------------------------
// const generateAdminResponse = (noiseLevel, consecutiveDays, status) => {
//   if (noiseLevel === "red") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. Appropriate action has been taken by the barangay.";
//     if (consecutiveDays >= 3)
//       return "The noise has been reported for 3 consecutive days. A barangay officer has been assigned to take action.";
//     return `Report received. Monitoring ongoing. Day ${consecutiveDays} of 3 for RED noise.`;
//   }

//   if (noiseLevel === "yellow") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. The barangay has addressed the issue.";
//     if (consecutiveDays >= 5)
//       return "Noise reported for 5 days. A barangay officer will take action.";
//     return `Report logged. Monitoring continues. Day ${consecutiveDays} of 5 for YELLOW noise.`;
//   }

//   if (noiseLevel === "green") {
//     if (status === "resolved")
//       return "Advice has been provided. This report is now resolved.";
//     return "Minor noise disturbance recorded. Barangay suggests communication with neighbors.";
//   }

//   return "";
// };

// // =======================================================================
// // ✅ POST: CREATE NEW NOISE REPORT WITH MULTIPLE FILES
// // =======================================================================
// router.post("/new-report", upload.array("media", 10), async (req, res) => {
//   try {
//     const { userId, reason, comment, noiseLevel, ai_analysis } = req.body;

//     // Validation
//     if (!userId) return res.status(400).json({ message: "User ID is required." });
//     if (!reason) return res.status(400).json({ message: "Reason is required." });
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({ message: "At least one media file is required." });
//     }

//     // Validate noise level
//     if (!["red", "yellow", "green"].includes(noiseLevel)) {
//       return res.status(400).json({ message: "Invalid noise level." });
//     }

//     // Parse location safely
//     let parsedLocation = null;
//     if (req.body.location) {
//       try {
//         parsedLocation = JSON.parse(req.body.location);
//       } catch {
//         return res.status(400).json({ message: "Invalid location format." });
//       }
//     }

//     // Process multiple attachments
//     const attachments = req.files.map(file => ({
//       url: file.path,
//       type: file.mimetype.startsWith('video/') ? 'video' : 'audio',
//       fileName: file.originalname,
//       fileSize: file.size,
//       mimeType: file.mimetype,
//       duration: null // You can add duration extraction if needed
//     }));

//     // Parse AI analysis results
//     let parsedAiResults = null;
//     let aiSummary = null;
    
//     if (ai_analysis) {
//       try {
//         parsedAiResults = JSON.parse(ai_analysis);
        
//         // Calculate AI summary if we have results
//         if (Array.isArray(parsedAiResults) && parsedAiResults.length > 0) {
//           const validResults = parsedAiResults.filter(r => r.detections && r.detections.length > 0);
          
//           if (validResults.length > 0) {
//             let topConfidence = 0;
//             let topDetection = null;
//             let totalDecibel = 0;
//             let maxDecibel = 0;
//             let minDecibel = Infinity;
//             let totalDistance = 0;
//             let distanceCount = 0;
            
//             validResults.forEach(result => {
//               // Track decibel stats
//               if (result.decibel) {
//                 totalDecibel += result.decibel;
//                 maxDecibel = Math.max(maxDecibel, result.decibel);
//                 minDecibel = Math.min(minDecibel, result.decibel);
//               }
              
//               // Track distance
//               if (result.distance?.meters) {
//                 totalDistance += result.distance.meters;
//                 distanceCount++;
//               }
              
//               // Find top detection across all files
//               if (result.detections && result.detections.length > 0) {
//                 const fileTop = result.detections[0];
//                 if (fileTop.confidence > topConfidence) {
//                   topConfidence = fileTop.confidence;
//                   topDetection = fileTop.class;
//                 }
//               }
//             });
            
//             aiSummary = {
//               topDetection,
//               averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
//               maxDecibel: maxDecibel || null,
//               minDecibel: minDecibel !== Infinity ? minDecibel : null,
//               estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
//               filesAnalyzed: validResults.length
//             };
//           }
//         }
//       } catch (error) {
//         console.error("❌ Error parsing AI analysis:", error);
//       }
//     }

//     // Create new report with all data
//     const newReport = new NoiseReport({
//       userId,
//       // Multiple files
//       attachments,
//       // Keep single mediaUrl for backward compatibility
//       mediaUrl: attachments[0]?.url,
//       mediaType: attachments[0]?.type,
//       reason,
//       comment: comment || "",
//       location: parsedLocation,
//       geoLocation: parsedLocation
//         ? {
//             type: "Point",
//             coordinates: [parsedLocation.longitude, parsedLocation.latitude],
//           }
//         : undefined,
//       noiseLevel,
//       // AI Results
//       aiResults: parsedAiResults,
//       aiSummary,
//       // Default status
//       status: "pending",
//       adminActions: [],
//     });

//     await newReport.save();

//     // Prepare response with summary
//     const response = {
//       message: "Noise report submitted successfully with AI analysis.",
//       report: {
//         ...newReport.toObject(),
//         // Include summary in response
//         aiSummary: aiSummary || { filesAnalyzed: attachments.length }
//       }
//     };

//     res.status(201).json(response);

//   } catch (error) {
//     console.error("❌ Error saving report:", error);
//     res.status(500).json({ message: "Error saving report", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: ALL REPORTS (with AI data)
// // =======================================================================
// router.get("/get-report", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find().sort({ createdAt: -1 });
    
//     // Add summary info to each report
//     const enrichedReports = reports.map(report => ({
//       ...report.toObject(),
//       hasAiResults: report.aiResults && report.aiResults.length > 0,
//       fileCount: report.attachments?.length || 1,
//       topDetection: report.aiSummary?.topDetection || report.reason
//     }));
    
//     res.json(enrichedReports);
//   } catch (error) {
//     console.error("❌ Error fetching reports:", error);
//     res.status(500).json({ message: "Error fetching reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: SINGLE REPORT BY ID (with full AI details)
// // =======================================================================
// router.get("/get-report/:reportId", async (req, res) => {
//   try {
//     const report = await NoiseReport.findById(req.params.reportId);
    
//     if (!report) {
//       return res.status(404).json({ message: "Report not found" });
//     }
    
//     res.json(report);
//   } catch (error) {
//     console.error("❌ Error fetching report:", error);
//     res.status(500).json({ message: "Error fetching report" });
//   }
// });

// // =======================================================================
// // ✅ GET: MAP DATA (CLUSTERING)
// // =======================================================================
// router.get("/map-data", async (req, res) => {
//   try {
//     const result = await NoiseReport.aggregate([
//       {
//         $match: {
//           "geoLocation.coordinates": { $exists: true },
//         },
//       },
//       {
//         $group: {
//           _id: {
//             lng: { $arrayElemAt: ["$geoLocation.coordinates", 0] },
//             lat: { $arrayElemAt: ["$geoLocation.coordinates", 1] },
//           },
//           count: { $sum: 1 },
//           // Add noise level distribution
//           redCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "red"] }, 1, 0] } },
//           yellowCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "yellow"] }, 1, 0] } },
//           greenCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "green"] }, 1, 0] } },
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           coordinates: ["$_id.lng", "$_id.lat"],
//           count: 1,
//           noiseLevels: {
//             red: "$redCount",
//             yellow: "$yellowCount",
//             green: "$greenCount"
//           }
//         },
//       },
//     ]);

//     res.json(result);
//   } catch (err) {
//     console.error("❌ Map data error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // =======================================================================
// // ⭐ GET: SINGLE USER — FETCH OWN REPORTS (with AI data)
// // =======================================================================
// router.get("/get-user-report/:userId", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find({ userId: req.params.userId }).sort({
//       createdAt: -1,
//     });

//     // Add file count and AI summary to each report
//     const enrichedReports = reports.map(report => ({
//       ...report.toObject(),
//       fileCount: report.attachments?.length || 1,
//       topAiDetection: report.aiSummary?.topDetection,
//       averageDecibel: report.aiSummary?.averageDecibel
//     }));

//     res.json({
//       message: "User reports fetched.",
//       count: reports.length,
//       reports: enrichedReports,
//     });
//   } catch (err) {
//     console.error("❌ Error fetching user reports:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// // =======================================================================
// // ✅ PUT: UPDATE REPORT STATUS
// // =======================================================================
// router.put("/update-status/:reportId", async (req, res) => {
//   try {
//     const { reportId } = req.params;
//     const { status } = req.body;

//     if (!["monitoring", "action_required", "resolved"].includes(status)) {
//       return res.status(400).json({ message: "Invalid status value." });
//     }

//     const updatedReport = await NoiseReport.findByIdAndUpdate(
//       reportId,
//       { 
//         status,
//         updatedAt: Date.now()
//       },
//       { new: true }
//     );

//     if (!updatedReport) {
//       return res.status(404).json({ message: "Report not found." });
//     }

//     res.status(200).json({
//       message: "Status updated successfully",
//       report: updatedReport,
//     });
//   } catch (error) {
//     console.error("❌ Error updating status:", error);
//     res.status(500).json({ message: "Error updating status", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: TOTAL REPORTS COUNT
// // =======================================================================
// router.get("/total-reports", async (req, res) => {
//   try {
//     const total = await NoiseReport.countDocuments();
//     res.json({ totalReports: total });
//   } catch (error) {
//     console.error("❌ Error counting reports:", error);
//     res.status(500).json({ message: "Error counting reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: AI STATISTICS
// // =======================================================================
// router.get("/ai-statistics", async (req, res) => {
//   try {
//     const stats = await NoiseReport.aggregate([
//       {
//         $match: {
//           "aiSummary.filesAnalyzed": { $gt: 0 }
//         }
//       },
//       {
//         $group: {
//           _id: null,
//           totalReportsWithAi: { $sum: 1 },
//           averageDecibel: { $avg: "$aiSummary.averageDecibel" },
//           maxDecibel: { $max: "$aiSummary.maxDecibel" },
//           averageDistance: { $avg: "$aiSummary.estimatedDistance" },
//           topDetections: { $push: "$aiSummary.topDetection" }
//         }
//       },
//       {
//         $project: {
//           _id: 0,
//           totalReportsWithAi: 1,
//           averageDecibel: { $round: ["$averageDecibel", 1] },
//           maxDecibel: 1,
//           averageDistance: { $round: ["$averageDistance", 1] },
//           topDetectionFrequency: { 
//             $slice: [ 
//               { $objectToArray: { 
//                 $arrayToObject: {
//                   $map: {
//                     input: { $setUnion: ["$topDetections"] },
//                     as: "detection",
//                     in: {
//                       k: "$$detection",
//                       v: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
//                     }
//                   }
//                 }
//               }},
//               5
//             ]
//           }
//         }
//       }
//     ]);

//     res.json(stats[0] || { 
//       totalReportsWithAi: 0,
//       message: "No AI-analyzed reports yet" 
//     });
//   } catch (error) {
//     console.error("❌ Error fetching AI stats:", error);
//     res.status(500).json({ message: "Error fetching AI statistics" });
//   }
// });

// module.exports = router;

// const express = require("express");
// const multer = require("multer");
// const { v2: cloudinary } = require("cloudinary");
// const { CloudinaryStorage } = require("multer-storage-cloudinary");
// const NoiseReport = require("../models/Report");

// const router = express.Router();

// // ------------------------------
// // Cloudinary Config
// // ------------------------------
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Cloudinary Storage for multiple files
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => ({
//     folder: "noise_reports",
//     resource_type: "auto",
//     public_id: `${Date.now()}-${file.originalname}`,
//   }),
// });

// // Configure multer for multiple file uploads (max 10 files)
// const upload = multer({ 
//   storage,
//   limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit per file
// });

// // ------------------------------
// // Helper: Admin Auto-Response Text
// // ------------------------------
// const generateAdminResponse = (noiseLevel, consecutiveDays, status) => {
//   if (noiseLevel === "red") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. Appropriate action has been taken by the barangay.";
//     if (consecutiveDays >= 3)
//       return "The noise has been reported for 3 consecutive days. A barangay officer has been assigned to take action.";
//     return `Report received. Monitoring ongoing. Day ${consecutiveDays} of 3 for RED noise.`;
//   }

//   if (noiseLevel === "yellow") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. The barangay has addressed the issue.";
//     if (consecutiveDays >= 5)
//       return "Noise reported for 5 days. A barangay officer will take action.";
//     return `Report logged. Monitoring continues. Day ${consecutiveDays} of 5 for YELLOW noise.`;
//   }

//   if (noiseLevel === "green") {
//     if (status === "resolved")
//       return "Advice has been provided. This report is now resolved.";
//     return "Minor noise disturbance recorded. Barangay suggests communication with neighbors.";
//   }

//   return "";
// };

// // =======================================================================
// // ✅ POST: CREATE NEW NOISE REPORT WITH MULTIPLE FILES
// // =======================================================================
// router.post("/new-report", upload.array("media", 10), async (req, res) => {
//   try {
//     const { userId, reason, comment, noiseLevel, ai_analysis } = req.body;

//     // Validation
//     if (!userId) return res.status(400).json({ message: "User ID is required." });
//     if (!reason) return res.status(400).json({ message: "Reason is required." });
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({ message: "At least one media file is required." });
//     }

//     // Validate noise level
//     if (!["red", "yellow", "green"].includes(noiseLevel)) {
//       return res.status(400).json({ message: "Invalid noise level." });
//     }

//     // Parse location safely
//     let parsedLocation = null;
//     if (req.body.location) {
//       try {
//         parsedLocation = JSON.parse(req.body.location);
//       } catch {
//         return res.status(400).json({ message: "Invalid location format." });
//       }
//     }

//     // Process multiple attachments
//     const attachments = req.files.map(file => ({
//       url: file.path,
//       type: file.mimetype.startsWith('video/') ? 'video' : 'audio',
//       fileName: file.originalname,
//       fileSize: file.size,
//       mimeType: file.mimetype,
//       duration: null // You can add duration extraction if needed
//     }));

//     // Parse AI analysis results
//     let parsedAiResults = null;
//     let aiSummary = null;
    
//     if (ai_analysis) {
//       try {
//         const rawAiResults = JSON.parse(ai_analysis);
        
//         // FIXED: Ensure each AI result has the required fields
//         if (Array.isArray(rawAiResults)) {
//           parsedAiResults = rawAiResults.map((result, index) => ({
//             // Required fields for schema
//             fileIndex: result.fileIndex !== undefined ? result.fileIndex : index,
//             fileName: result.fileName || `recording_${index}.${result.fileType === 'video' ? 'mp4' : 'm4a'}`,
//             fileType: result.fileType || (attachments[index]?.type || 'audio'),
            
//             // AI data
//             detections: result.detections || [],
//             decibel: result.decibel || 0,
//             noise_level: result.noise_level || {
//               level: 'Unknown',
//               value: 'yellow',
//               description: 'Unknown',
//               range: '0-0 dB'
//             },
//             distance: result.distance || null,
//             processing_time: result.processing_time || 0
//           }));
          
//           // Calculate AI summary if we have results
//           const validResults = parsedAiResults.filter(r => r.detections && r.detections.length > 0);
          
//           if (validResults.length > 0) {
//             let topConfidence = 0;
//             let topDetection = null;
//             let totalDecibel = 0;
//             let maxDecibel = 0;
//             let minDecibel = Infinity;
//             let totalDistance = 0;
//             let distanceCount = 0;
            
//             validResults.forEach(result => {
//               // Track decibel stats
//               if (result.decibel) {
//                 totalDecibel += result.decibel;
//                 maxDecibel = Math.max(maxDecibel, result.decibel);
//                 minDecibel = Math.min(minDecibel, result.decibel);
//               }
              
//               // Track distance
//               if (result.distance?.meters) {
//                 totalDistance += result.distance.meters;
//                 distanceCount++;
//               }
              
//               // Find top detection across all files
//               if (result.detections && result.detections.length > 0) {
//                 const fileTop = result.detections[0];
//                 if (fileTop.confidence > topConfidence) {
//                   topConfidence = fileTop.confidence;
//                   topDetection = fileTop.class;
//                 }
//               }
//             });
            
//             aiSummary = {
//               topDetection,
//               averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
//               maxDecibel: maxDecibel || null,
//               minDecibel: minDecibel !== Infinity ? minDecibel : null,
//               estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
//               filesAnalyzed: validResults.length
//             };
//           }
//         }
//       } catch (error) {
//         console.error("❌ Error parsing AI analysis:", error);
//       }
//     }

//     // Create new report with all data
//     const newReport = new NoiseReport({
//       userId,
//       // Multiple files
//       attachments,
//       // Keep single mediaUrl for backward compatibility
//       mediaUrl: attachments[0]?.url,
//       mediaType: attachments[0]?.type,
//       reason,
//       comment: comment || "",
//       location: parsedLocation,
//       geoLocation: parsedLocation
//         ? {
//             type: "Point",
//             coordinates: [parsedLocation.longitude, parsedLocation.latitude],
//           }
//         : undefined,
//       noiseLevel,
//       // AI Results - now with required fields
//       aiResults: parsedAiResults,
//       aiSummary,
//       // Default status
//       status: "pending",
//       adminActions: [],
//     });

//     await newReport.save();

//     // Prepare response with summary
//     const response = {
//       message: "Noise report submitted successfully with AI analysis.",
//       report: {
//         ...newReport.toObject(),
//         // Include summary in response
//         aiSummary: aiSummary || { filesAnalyzed: attachments.length }
//       }
//     };

//     res.status(201).json(response);

//   } catch (error) {
//     console.error("❌ Error saving report:", error);
//     res.status(500).json({ message: "Error saving report", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: ALL REPORTS (with AI data)
// // =======================================================================
// router.get("/get-report", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find().sort({ createdAt: -1 });
    
//     // Add summary info to each report
//     const enrichedReports = reports.map(report => ({
//       ...report.toObject(),
//       hasAiResults: report.aiResults && report.aiResults.length > 0,
//       fileCount: report.attachments?.length || 1,
//       topDetection: report.aiSummary?.topDetection || report.reason
//     }));
    
//     res.json(enrichedReports);
//   } catch (error) {
//     console.error("❌ Error fetching reports:", error);
//     res.status(500).json({ message: "Error fetching reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: SINGLE REPORT BY ID (with full AI details)
// // =======================================================================
// router.get("/get-report/:reportId", async (req, res) => {
//   try {
//     const report = await NoiseReport.findById(req.params.reportId);
    
//     if (!report) {
//       return res.status(404).json({ message: "Report not found" });
//     }
    
//     res.json(report);
//   } catch (error) {
//     console.error("❌ Error fetching report:", error);
//     res.status(500).json({ message: "Error fetching report" });
//   }
// });

// // =======================================================================
// // ✅ GET: MAP DATA (CLUSTERING)
// // =======================================================================
// router.get("/map-data", async (req, res) => {
//   try {
//     const result = await NoiseReport.aggregate([
//       {
//         $match: {
//           "geoLocation.coordinates": { $exists: true },
//         },
//       },
//       {
//         $group: {
//           _id: {
//             lng: { $arrayElemAt: ["$geoLocation.coordinates", 0] },
//             lat: { $arrayElemAt: ["$geoLocation.coordinates", 1] },
//           },
//           count: { $sum: 1 },
//           // Add noise level distribution
//           redCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "red"] }, 1, 0] } },
//           yellowCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "yellow"] }, 1, 0] } },
//           greenCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "green"] }, 1, 0] } },
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           coordinates: ["$_id.lng", "$_id.lat"],
//           count: 1,
//           noiseLevels: {
//             red: "$redCount",
//             yellow: "$yellowCount",
//             green: "$greenCount"
//           }
//         },
//       },
//     ]);

//     res.json(result);
//   } catch (err) {
//     console.error("❌ Map data error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // =======================================================================
// // ⭐ GET: SINGLE USER — FETCH OWN REPORTS (with AI data)
// // =======================================================================
// router.get("/get-user-report/:userId", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find({ userId: req.params.userId }).sort({
//       createdAt: -1,
//     });

//     // Add file count and AI summary to each report
//     const enrichedReports = reports.map(report => ({
//       ...report.toObject(),
//       fileCount: report.attachments?.length || 1,
//       topAiDetection: report.aiSummary?.topDetection,
//       averageDecibel: report.aiSummary?.averageDecibel
//     }));

//     res.json({
//       message: "User reports fetched.",
//       count: reports.length,
//       reports: enrichedReports,
//     });
//   } catch (err) {
//     console.error("❌ Error fetching user reports:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// // =======================================================================
// // ✅ PUT: UPDATE REPORT STATUS
// // =======================================================================
// router.put("/update-status/:reportId", async (req, res) => {
//   try {
//     const { reportId } = req.params;
//     const { status } = req.body;

//     if (!["monitoring", "action_required", "resolved"].includes(status)) {
//       return res.status(400).json({ message: "Invalid status value." });
//     }

//     const updatedReport = await NoiseReport.findByIdAndUpdate(
//       reportId,
//       { 
//         status,
//         updatedAt: Date.now()
//       },
//       { new: true }
//     );

//     if (!updatedReport) {
//       return res.status(404).json({ message: "Report not found." });
//     }

//     res.status(200).json({
//       message: "Status updated successfully",
//       report: updatedReport,
//     });
//   } catch (error) {
//     console.error("❌ Error updating status:", error);
//     res.status(500).json({ message: "Error updating status", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: TOTAL REPORTS COUNT
// // =======================================================================
// router.get("/total-reports", async (req, res) => {
//   try {
//     const total = await NoiseReport.countDocuments();
//     res.json({ totalReports: total });
//   } catch (error) {
//     console.error("❌ Error counting reports:", error);
//     res.status(500).json({ message: "Error counting reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: AI STATISTICS
// // =======================================================================
// router.get("/ai-statistics", async (req, res) => {
//   try {
//     const stats = await NoiseReport.aggregate([
//       {
//         $match: {
//           "aiSummary.filesAnalyzed": { $gt: 0 }
//         }
//       },
//       {
//         $group: {
//           _id: null,
//           totalReportsWithAi: { $sum: 1 },
//           averageDecibel: { $avg: "$aiSummary.averageDecibel" },
//           maxDecibel: { $max: "$aiSummary.maxDecibel" },
//           averageDistance: { $avg: "$aiSummary.estimatedDistance" },
//           topDetections: { $push: "$aiSummary.topDetection" }
//         }
//       },
//       {
//         $project: {
//           _id: 0,
//           totalReportsWithAi: 1,
//           averageDecibel: { $round: ["$averageDecibel", 1] },
//           maxDecibel: 1,
//           averageDistance: { $round: ["$averageDistance", 1] },
//           topDetectionFrequency: { 
//             $slice: [ 
//               { $objectToArray: { 
//                 $arrayToObject: {
//                   $map: {
//                     input: { $setUnion: ["$topDetections"] },
//                     as: "detection",
//                     in: {
//                       k: "$$detection",
//                       v: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
//                     }
//                   }
//                 }
//               }},
//               5
//             ]
//           }
//         }
//       }
//     ]);

//     res.json(stats[0] || { 
//       totalReportsWithAi: 0,
//       message: "No AI-analyzed reports yet" 
//     });
//   } catch (error) {
//     console.error("❌ Error fetching AI stats:", error);
//     res.status(500).json({ message: "Error fetching AI statistics" });
//   }
// });

// module.exports = router;


// const express = require("express");
// const multer = require("multer");
// const { v2: cloudinary } = require("cloudinary");
// const { CloudinaryStorage } = require("multer-storage-cloudinary");
// const NoiseReport = require("../models/Report");

// const router = express.Router();

// // ------------------------------
// // Cloudinary Config
// // ------------------------------
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Cloudinary Storage for multiple files
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => ({
//     folder: "noise_reports",
//     resource_type: "auto",
//     public_id: `${Date.now()}-${file.originalname}`,
//   }),
// });

// // Configure multer for multiple file uploads (max 10 files)
// const upload = multer({ 
//   storage,
//   limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit per file
// });

// // ------------------------------
// // Helper: Admin Auto-Response Text
// // ------------------------------
// const generateAdminResponse = (noiseLevel, consecutiveDays, status) => {
//   if (noiseLevel === "red") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. Appropriate action has been taken by the barangay.";
//     if (consecutiveDays >= 3)
//       return "The noise has been reported for 3 consecutive days. A barangay officer has been assigned to take action.";
//     return `Report received. Monitoring ongoing. Day ${consecutiveDays} of 3 for RED noise.`;
//   }

//   if (noiseLevel === "yellow") {
//     if (status === "resolved")
//       return "Your noise complaint has been resolved. The barangay has addressed the issue.";
//     if (consecutiveDays >= 5)
//       return "Noise reported for 5 days. A barangay officer will take action.";
//     return `Report logged. Monitoring continues. Day ${consecutiveDays} of 5 for YELLOW noise.`;
//   }

//   if (noiseLevel === "green") {
//     if (status === "resolved")
//       return "Advice has been provided. This report is now resolved.";
//     return "Minor noise disturbance recorded. Barangay suggests communication with neighbors.";
//   }

//   return "";
// };

// // =======================================================================
// // ✅ POST: CREATE NEW NOISE REPORT WITH MULTIPLE FILES
// // =======================================================================
// router.post("/new-report", upload.array("media", 10), async (req, res) => {
//   try {
//     const { 
//       userId, 
//       comment, 
//       noiseLevel,
//       // Individual AI fields from formData
//       ai_decibel,
//       ai_noise_level,
//       ai_noise_value,
//       ai_noise_description,
//       ai_detection_1_class,
//       ai_detection_1_confidence,
//       ai_detection_2_class,
//       ai_detection_2_confidence,
//       ai_detection_3_class,
//       ai_detection_3_confidence,
//       ai_distance_meters,
//       ai_distance_category,
//       ai_distance_description,
//       ai_distance_icon,
//       ai_distance_reference_sound,
//       ai_distance_reference_db,
//       ai_total_duration,
//       ai_recording_duration,
//       // Location fields
//       location_latitude,
//       location_longitude,
//       location_address_street,
//       location_address_city,
//       location_address_region,
//       location_address_country,
//       location_address_postalCode,
//       location_timestamp,
//       // App metadata
//       app_version,
//       platform,
//       platform_version,
//       timestamp
//     } = req.body;

//     // Validation
//     if (!userId) return res.status(400).json({ message: "User ID is required." });
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({ message: "At least one media file is required." });
//     }

//     // Validate noise level
//    if (!["red", "yellow", "green", "critical"].includes(noiseLevel)) {
//   return res.status(400).json({ message: "Invalid noise level." });
// }
//     // Process multiple attachments
//     const attachments = req.files.map(file => ({
//       url: file.path,
//       type: file.mimetype.startsWith('video/') ? 'video' : 'audio',
//       fileName: file.originalname,
//       fileSize: file.size,
//       mimeType: file.mimetype,
//       duration: ai_total_duration ? parseFloat(ai_total_duration) : null
//     }));

//     // Parse AI analysis JSON if provided (from ai_analysis field)
//     let parsedAiResults = null;
//     let rawAiResponse = null;
    
//     if (req.body.ai_analysis) {
//       try {
//         rawAiResponse = JSON.parse(req.body.ai_analysis);
        
//         // Format AI results for the schema
//         if (Array.isArray(rawAiResponse)) {
//           parsedAiResults = rawAiResponse.map((result, index) => ({
//             fileIndex: result.fileIndex !== undefined ? result.fileIndex : index,
//             detections: result.detections || [],
//             decibel: result.decibel || 0,
//             noise_level: result.noise_level || {
//               level: ai_noise_level || 'Unknown',
//               value: ai_noise_value || noiseLevel,
//               description: ai_noise_description || '',
//               range: '0-0 dB'
//             },
//             distance: result.distance || (ai_distance_meters ? {
//               meters: parseFloat(ai_distance_meters),
//               category: ai_distance_category,
//               description: ai_distance_description,
//               icon: ai_distance_icon,
//               reference_sound: ai_distance_reference_sound,
//               reference_db: ai_distance_reference_db ? parseFloat(ai_distance_reference_db) : null
//             } : null),
//             processing_time: result.processing_time || 0
//           }));
//         } else if (typeof rawAiResponse === 'object') {
//           // Handle single file response
//           parsedAiResults = [{
//             fileIndex: 0,
//             detections: rawAiResponse.detections || [],
//             decibel: rawAiResponse.decibel || 0,
//             noise_level: rawAiResponse.noise_level || {
//               level: ai_noise_level || 'Unknown',
//               value: ai_noise_value || noiseLevel,
//               description: ai_noise_description || '',
//               range: '0-0 dB'
//             },
//             distance: rawAiResponse.distance || (ai_distance_meters ? {
//               meters: parseFloat(ai_distance_meters),
//               category: ai_distance_category,
//               description: ai_distance_description,
//               icon: ai_distance_icon,
//               reference_sound: ai_distance_reference_sound,
//               reference_db: ai_distance_reference_db ? parseFloat(ai_distance_reference_db) : null
//             } : null),
//             processing_time: rawAiResponse.processing_time || 0
//           }];
//         }
//       } catch (error) {
//         console.error("❌ Error parsing AI analysis JSON:", error);
//       }
//     }

//     // Build location object
//     let parsedLocation = null;
//     if (location_latitude && location_longitude) {
//       parsedLocation = {
//         latitude: parseFloat(location_latitude),
//         longitude: parseFloat(location_longitude),
//         address: {
//           street: location_address_street || '',
//           city: location_address_city || '',
//           region: location_address_region || '',
//           country: location_address_country || '',
//           postalCode: location_address_postalCode || ''
//         },
//         timestamp: location_timestamp || new Date().toISOString()
//       };
//     } else if (req.body.location) {
//       // Try to parse location JSON if provided
//       try {
//         parsedLocation = JSON.parse(req.body.location);
//       } catch {
//         // Ignore parsing error
//       }
//     }

//     // Determine reason from AI detections
//     let reason = ai_detection_1_class || 'Noise Disturbance';
    
//     // Calculate AI summary
//     let aiSummary = null;
//     if (parsedAiResults && parsedAiResults.length > 0) {
//       const validResults = parsedAiResults.filter(r => r.detections && r.detections.length > 0);
      
//       if (validResults.length > 0) {
//         let topConfidence = 0;
//         let topDetection = null;
//         let totalDecibel = 0;
//         let maxDecibel = 0;
//         let minDecibel = Infinity;
//         let totalDistance = 0;
//         let distanceCount = 0;
//         let totalDetections = 0;
        
//         validResults.forEach(result => {
//           // Track decibel stats
//           if (result.decibel) {
//             totalDecibel += result.decibel;
//             maxDecibel = Math.max(maxDecibel, result.decibel);
//             minDecibel = Math.min(minDecibel, result.decibel);
//           }
          
//           // Track distance
//           if (result.distance?.meters) {
//             totalDistance += result.distance.meters;
//             distanceCount++;
//           }
          
//           // Count total detections
//           if (result.detections) {
//             totalDetections += result.detections.length;
//           }
          
//           // Find top detection
//           if (result.detections && result.detections.length > 0) {
//             const fileTop = result.detections[0];
//             if (fileTop.confidence > topConfidence) {
//               topConfidence = fileTop.confidence;
//               topDetection = fileTop.class;
//             }
//           }
//         });
        
//         // Update reason with top detection
//         if (topDetection) {
//           reason = topDetection;
//         }
        
//         // Get distance category from the best result
//         let distanceCategory = null;
//         if (distanceCount > 0) {
//           const bestResult = validResults.find(r => r.distance?.meters) || validResults[0];
//           distanceCategory = bestResult.distance?.category;
//         }
        
//         aiSummary = {
//           topDetection: topDetection,
//           topConfidence: topConfidence > 0 ? topConfidence : null,
//           averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
//           maxDecibel: maxDecibel !== 0 ? maxDecibel : null,
//           minDecibel: minDecibel !== Infinity ? minDecibel : null,
//           estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
//           distanceCategory: distanceCategory,
//           filesAnalyzed: validResults.length,
//           totalDetections: totalDetections
//         };
//       }
//     }

//     // Create new report with all data
//     const newReport = new NoiseReport({
//       userId,
//       // Multiple files
//       attachments,
//       // Keep single mediaUrl for backward compatibility
//       mediaUrl: attachments[0]?.url,
//       mediaType: attachments[0]?.type,
      
//       // Reason from AI top detection
//       reason,
      
//       // User comment
//       comment: comment || "",
      
//       // Location data
//       location: parsedLocation,
//       geoLocation: parsedLocation
//         ? {
//             type: "Point",
//             coordinates: [parsedLocation.longitude, parsedLocation.latitude],
//           }
//         : undefined,
      
//       // Noise level
//       noiseLevel,
      
//       // Complete AI Results
//       aiResults: parsedAiResults,
//       rawAiResponse: rawAiResponse,
//       aiSummary,
      
//       // Individual AI fields
//       ai_decibel: ai_decibel ? parseFloat(ai_decibel) : null,
//       ai_noise_level: ai_noise_level,
//       ai_noise_value: ai_noise_value,
//       ai_noise_description: ai_noise_description,
      
//       // Top 3 detections
//       ai_detection_1_class,
//       ai_detection_1_confidence: ai_detection_1_confidence ? parseFloat(ai_detection_1_confidence) : null,
//       ai_detection_2_class,
//       ai_detection_2_confidence: ai_detection_2_confidence ? parseFloat(ai_detection_2_confidence) : null,
//       ai_detection_3_class,
//       ai_detection_3_confidence: ai_detection_3_confidence ? parseFloat(ai_detection_3_confidence) : null,
      
//       // Distance fields
//       ai_distance_meters: ai_distance_meters ? parseFloat(ai_distance_meters) : null,
//       ai_distance_category,
//       ai_distance_description,
//       ai_distance_icon,
//       ai_distance_reference_sound,
//       ai_distance_reference_db: ai_distance_reference_db ? parseFloat(ai_distance_reference_db) : null,
      
//       // Audio metadata
//       ai_total_duration: ai_total_duration ? parseFloat(ai_total_duration) : null,
//       ai_recording_duration: ai_recording_duration ? parseFloat(ai_recording_duration) : null,
      
//       // Individual location fields
//       location_latitude: location_latitude ? parseFloat(location_latitude) : null,
//       location_longitude: location_longitude ? parseFloat(location_longitude) : null,
//       location_address_street,
//       location_address_city,
//       location_address_region,
//       location_address_country,
//       location_address_postalCode,
//       location_timestamp,
      
//       // App metadata
//       app_version,
//       platform,
//       platform_version,
      
//       // Default status
//       status: "pending",
//       consecutiveDays: 1,
//       adminActions: [],
      
//       createdAt: timestamp || Date.now()
//     });

//     await newReport.save();

//     // Generate admin response
//     const adminResponse = generateAdminResponse(
//       noiseLevel, 
//       newReport.consecutiveDays, 
//       newReport.status
//     );

//     // Prepare response with summary
//     const response = {
//       message: "Noise report submitted successfully with AI analysis.",
//       reportId: newReport._id,
//       adminResponse,
//       report: {
//         id: newReport._id,
//         reason: newReport.reason,
//         noiseLevel: newReport.noiseLevel,
//         fileCount: attachments.length,
//         aiSummary: aiSummary || { filesAnalyzed: attachments.length },
//         topDetection: newReport.ai_detection_1_class,
//         createdAt: newReport.createdAt
//       }
//     };

//     res.status(201).json(response);

//   } catch (error) {
//     console.error("❌ Error saving report:", error);
//     res.status(500).json({ message: "Error saving report", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: ALL REPORTS (with AI data)
// // =======================================================================
// router.get("/get-report", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find().sort({ createdAt: -1 });
    
//     // Add summary info to each report
//     const enrichedReports = reports.map(report => {
//       const reportObj = report.toObject();
//       return {
//         ...reportObj,
//         hasAiResults: !!(reportObj.aiResults && reportObj.aiResults.length > 0),
//         fileCount: reportObj.attachments?.length || 1,
//         topDetection: reportObj.aiSummary?.topDetection || reportObj.ai_detection_1_class || reportObj.reason,
//         topConfidence: reportObj.aiSummary?.topConfidence || reportObj.ai_detection_1_confidence,
//         averageDecibel: reportObj.aiSummary?.averageDecibel || reportObj.ai_decibel,
//         estimatedDistance: reportObj.aiSummary?.estimatedDistance || reportObj.ai_distance_meters
//       };
//     });
    
//     res.json(enrichedReports);
//   } catch (error) {
//     console.error("❌ Error fetching reports:", error);
//     res.status(500).json({ message: "Error fetching reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: SINGLE REPORT BY ID (with full AI details)
// // =======================================================================
// router.get("/get-report/:reportId", async (req, res) => {
//   try {
//     const report = await NoiseReport.findById(req.params.reportId);
    
//     if (!report) {
//       return res.status(404).json({ message: "Report not found" });
//     }
    
//     // Enrich with computed fields
//     const reportObj = report.toObject();
//     const enrichedReport = {
//       ...reportObj,
//       hasMultipleFiles: reportObj.attachments?.length > 1,
//       fileCount: reportObj.attachments?.length || 1,
//       allDetections: reportObj.aiResults?.flatMap(r => r.detections || []) || [],
//       topDetections: [
//         reportObj.ai_detection_1_class ? { class: reportObj.ai_detection_1_class, confidence: reportObj.ai_detection_1_confidence } : null,
//         reportObj.ai_detection_2_class ? { class: reportObj.ai_detection_2_class, confidence: reportObj.ai_detection_2_confidence } : null,
//         reportObj.ai_detection_3_class ? { class: reportObj.ai_detection_3_class, confidence: reportObj.ai_detection_3_confidence } : null
//       ].filter(Boolean)
//     };
    
//     res.json(enrichedReport);
//   } catch (error) {
//     console.error("❌ Error fetching report:", error);
//     res.status(500).json({ message: "Error fetching report" });
//   }
// });

// // =======================================================================
// // ✅ GET: MAP DATA (CLUSTERING)
// // =======================================================================
// router.get("/map-data", async (req, res) => {
//   try {
//     const result = await NoiseReport.aggregate([
//       {
//         $match: {
//           "geoLocation.coordinates": { $exists: true, $ne: null },
//         },
//       },
//       {
//         $group: {
//           _id: {
//             lng: { $arrayElemAt: ["$geoLocation.coordinates", 0] },
//             lat: { $arrayElemAt: ["$geoLocation.coordinates", 1] },
//           },
//           count: { $sum: 1 },
//           // Add noise level distribution
//           redCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "red"] }, 1, 0] } },
//           yellowCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "yellow"] }, 1, 0] } },
//           greenCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "green"] }, 1, 0] } },
//           // Add top detection for this location
//           topDetections: { $push: "$ai_detection_1_class" },
//           averageDecibel: { $avg: "$ai_decibel" }
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           coordinates: ["$_id.lng", "$_id.lat"],
//           count: 1,
//           noiseLevels: {
//             red: "$redCount",
//             yellow: "$yellowCount",
//             green: "$greenCount"
//           },
//           mostCommonSound: {
//             $arrayElemAt: [
//               { $objectToArray: { 
//                 $arrayToObject: {
//                   $map: {
//                     input: { $setUnion: ["$topDetections"] },
//                     as: "detection",
//                     in: {
//                       k: "$$detection",
//                       v: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
//                     }
//                   }
//                 }
//               }},
//               0
//             ]
//           },
//           avgDecibel: { $round: ["$averageDecibel", 1] }
//         },
//       },
//     ]);

//     res.json(result);
//   } catch (err) {
//     console.error("❌ Map data error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// });

// // =======================================================================
// // ⭐ GET: SINGLE USER — FETCH OWN REPORTS (with AI data)
// // =======================================================================
// router.get("/get-user-report/:userId", async (req, res) => {
//   try {
//     const reports = await NoiseReport.find({ userId: req.params.userId }).sort({
//       createdAt: -1,
//     });

//     // Add file count and AI summary to each report
//     const enrichedReports = reports.map(report => {
//       const reportObj = report.toObject();
//       return {
//         ...reportObj,
//         fileCount: reportObj.attachments?.length || 1,
//         topAiDetection: reportObj.aiSummary?.topDetection || reportObj.ai_detection_1_class,
//         topConfidence: reportObj.aiSummary?.topConfidence || reportObj.ai_detection_1_confidence,
//         averageDecibel: reportObj.aiSummary?.averageDecibel || reportObj.ai_decibel,
//         estimatedDistance: reportObj.aiSummary?.estimatedDistance || reportObj.ai_distance_meters,
//         allDetections: reportObj.aiResults?.flatMap(r => r.detections || []) || []
//       };
//     });

//     res.json({
//       message: "User reports fetched.",
//       count: reports.length,
//       reports: enrichedReports,
//     });
//   } catch (err) {
//     console.error("❌ Error fetching user reports:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// // =======================================================================
// // ✅ PUT: UPDATE REPORT STATUS
// // =======================================================================
// router.put("/update-status/:reportId", async (req, res) => {
//   try {
//     const { reportId } = req.params;
//     const { status } = req.body;

//     if (!["monitoring", "action_required", "resolved"].includes(status)) {
//       return res.status(400).json({ message: "Invalid status value." });
//     }

//     const updatedReport = await NoiseReport.findByIdAndUpdate(
//       reportId,
//       { 
//         status,
//         updatedAt: Date.now()
//       },
//       { new: true }
//     );

//     if (!updatedReport) {
//       return res.status(404).json({ message: "Report not found." });
//     }

//     // Generate admin response based on new status
//     const adminResponse = generateAdminResponse(
//       updatedReport.noiseLevel,
//       updatedReport.consecutiveDays,
//       status
//     );

//     res.status(200).json({
//       message: "Status updated successfully",
//       adminResponse,
//       report: {
//         id: updatedReport._id,
//         status: updatedReport.status,
//         noiseLevel: updatedReport.noiseLevel,
//         updatedAt: updatedReport.updatedAt
//       },
//     });
//   } catch (error) {
//     console.error("❌ Error updating status:", error);
//     res.status(500).json({ message: "Error updating status", error: error.message });
//   }
// });

// // =======================================================================
// // ✅ GET: TOTAL REPORTS COUNT
// // =======================================================================
// router.get("/total-reports", async (req, res) => {
//   try {
//     const total = await NoiseReport.countDocuments();
//     const byNoiseLevel = await NoiseReport.aggregate([
//       {
//         $group: {
//           _id: "$noiseLevel",
//           count: { $sum: 1 }
//         }
//       }
//     ]);
    
//     const byStatus = await NoiseReport.aggregate([
//       {
//         $group: {
//           _id: "$status",
//           count: { $sum: 1 }
//         }
//       }
//     ]);
    
//     res.json({ 
//       totalReports: total,
//       byNoiseLevel: byNoiseLevel.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
//       byStatus: byStatus.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {})
//     });
//   } catch (error) {
//     console.error("❌ Error counting reports:", error);
//     res.status(500).json({ message: "Error counting reports" });
//   }
// });

// // =======================================================================
// // ✅ GET: AI STATISTICS
// // =======================================================================
// router.get("/ai-statistics", async (req, res) => {
//   try {
//     const stats = await NoiseReport.aggregate([
//       {
//         $match: {
//           $or: [
//             { "aiSummary.filesAnalyzed": { $gt: 0 } },
//             { ai_decibel: { $exists: true, $ne: null } }
//           ]
//         }
//       },
//       {
//         $group: {
//           _id: null,
//           totalReportsWithAi: { $sum: 1 },
//           averageDecibel: { $avg: "$aiSummary.averageDecibel" },
//           maxDecibel: { $max: "$aiSummary.maxDecibel" },
//           minDecibel: { $min: "$aiSummary.minDecibel" },
//           averageDistance: { $avg: "$aiSummary.estimatedDistance" },
//           totalDetections: { $sum: "$aiSummary.totalDetections" },
//           topDetections: { $push: "$aiSummary.topDetection" }
//         }
//       },
//       {
//         $project: {
//           _id: 0,
//           totalReportsWithAi: 1,
//           averageDecibel: { $round: ["$averageDecibel", 1] },
//           maxDecibel: 1,
//           minDecibel: 1,
//           averageDistance: { $round: ["$averageDistance", 1] },
//           totalDetections: 1,
//           topDetectionFrequency: { 
//             $slice: [ 
//               { 
//                 $map: {
//                   input: { $setUnion: ["$topDetections"] },
//                   as: "detection",
//                   in: {
//                     class: "$$detection",
//                     count: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
//                   }
//                 }
//               },
//               10
//             ]
//           }
//         }
//       }
//     ]);

//     // Get noise level distribution for AI-analyzed reports
//     const noiseLevelDist = await NoiseReport.aggregate([
//       {
//         $match: {
//           ai_decibel: { $exists: true, $ne: null }
//         }
//       },
//       {
//         $group: {
//           _id: "$noiseLevel",
//           count: { $sum: 1 }
//         }
//       }
//     ]);

//     res.json({
//       ...(stats[0] || { 
//         totalReportsWithAi: 0,
//         message: "No AI-analyzed reports yet" 
//       }),
//       noiseLevelDistribution: noiseLevelDist.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {})
//     });
//   } catch (error) {
//     console.error("❌ Error fetching AI stats:", error);
//     res.status(500).json({ message: "Error fetching AI statistics" });
//   }
// });

// // =======================================================================
// // ✅ GET: RECENT AI DETECTIONS
// // =======================================================================
// router.get("/recent-detections", async (req, res) => {
//   try {
//     const limit = parseInt(req.query.limit) || 20;
    
//     const recentDetections = await NoiseReport.aggregate([
//       {
//         $match: {
//           ai_detection_1_class: { $exists: true, $ne: null }
//         }
//       },
//       {
//         $sort: { createdAt: -1 }
//       },
//       {
//         $limit: limit
//       },
//       {
//         $project: {
//           _id: 1,
//           createdAt: 1,
//           noiseLevel: 1,
//           detection1: { class: "$ai_detection_1_class", confidence: "$ai_detection_1_confidence" },
//           detection2: { class: "$ai_detection_2_class", confidence: "$ai_detection_2_confidence" },
//           detection3: { class: "$ai_detection_3_class", confidence: "$ai_detection_3_confidence" },
//           decibel: "$ai_decibel",
//           distance: "$ai_distance_meters",
//           location: {
//             city: "$location_address_city",
//             street: "$location_address_street"
//           }
//         }
//       }
//     ]);
    
//     res.json(recentDetections);
//   } catch (error) {
//     console.error("❌ Error fetching recent detections:", error);
//     res.status(500).json({ message: "Error fetching recent detections" });
//   }
// });

// module.exports = router;

const express = require("express");
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const NoiseReport = require("../models/Report");

const router = express.Router();

// ------------------------------
// Severity Mapping Functions
// ------------------------------
const mapSeverityToEnum = (severity) => {
  if (!severity) return "NONE";
  
  const severityMap = {
    'NONE': 'NONE',
    'MILD': 'MILD',
    'MINOR': 'MILD',  // Map MINOR to MILD for enum validation
    'MODERATE': 'MODERATE',
    'SEVERE': 'SEVERE',
    'CRITICAL': 'CRITICAL',
    'UNKNOWN': 'NONE'
  };
  
  return severityMap[severity.toUpperCase()] || "MILD";
};

const mapSeverityToNoiseLevel = (severity) => {
  if (!severity) return "yellow";
  
  const severityMap = {
    'NONE': 'green',
    'MILD': 'green',
    'MINOR': 'yellow',  // Map MINOR to yellow for display
    'MODERATE': 'yellow',
    'SEVERE': 'red',
    'CRITICAL': 'critical'
  };
  
  return severityMap[severity.toUpperCase()] || "yellow";
};

const mapSeverityToLabel = (severity) => {
  if (!severity) return "Medium";
  
  const labelMap = {
    'NONE': 'Low',
    'MILD': 'Low',
    'MINOR': 'Medium',
    'MODERATE': 'Medium',
    'SEVERE': 'High',
    'CRITICAL': 'Critical'
  };
  
  return labelMap[severity.toUpperCase()] || "Medium";
};

// ------------------------------
// Cloudinary Config
// ------------------------------
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Cloudinary Storage for multiple files
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "noise_reports",
    resource_type: "auto",
    public_id: `${Date.now()}-${file.originalname}`,
  }),
});

// Configure multer for multiple file uploads (max 20 files)
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit per file
});

// Helper: Admin Auto-Response Text
const generateAdminResponse = (noiseLevel, consecutiveDays, status) => {
  if (noiseLevel === "critical" || noiseLevel === "red") {
    if (status === "resolved")
      return "Your noise complaint has been resolved. Appropriate action has been taken by the barangay.";
    if (consecutiveDays >= 3)
      return "The noise has been reported for 3 consecutive days. A barangay officer has been assigned to take action.";
    return `Report received. Monitoring ongoing. Day ${consecutiveDays} of 3 for ${noiseLevel.toUpperCase()} noise.`;
  }

  if (noiseLevel === "yellow") {
    if (status === "resolved")
      return "Your noise complaint has been resolved. The barangay has addressed the issue.";
    if (consecutiveDays >= 5)
      return "Noise reported for 5 days. A barangay officer will take action.";
    return `Report logged. Monitoring continues. Day ${consecutiveDays} of 5 for YELLOW noise.`;
  }

  if (noiseLevel === "green") {
    if (status === "resolved")
      return "Advice has been provided. This report is now resolved.";
    return "Minor noise disturbance recorded. Barangay suggests communication with neighbors.";
  }

  return "";
};

// =======================================================================
// ✅ POST: CREATE NEW NOISE REPORT WITH MULTIPLE FILES
// =======================================================================
router.post("/new-report", upload.array("media", 20), async (req, res) => {
  try {
    console.log("📥 Received new report submission");
    console.log("📁 Files received:", req.files?.length || 0);
    console.log("📝 Form data keys:", Object.keys(req.body));

    const { 
      userId, 
      comment, 
      noiseLevel,
      total_files,
      app_version,
      platform,
      platform_version,
      timestamp
    } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one media file is required." });
    }

    // Validate noise level (must be one of: green, yellow, red, critical)
    if (!["green", "yellow", "red", "critical"].includes(noiseLevel)) {
      return res.status(400).json({ message: "Invalid noise level. Must be green, yellow, red, or critical." });
    }

    console.log(`📊 Overall noise level: ${noiseLevel}`);

    // Process each file and its associated AI data
    const attachments = [];
    const aiResultsArray = [];
    let topDetections = [];
    let maxDecibel = 0;
    let minDecibel = Infinity;
    let totalDecibel = 0;
    let totalDistance = 0;
    let distanceCount = 0;
    let reportableCount = 0;
    let severeCount = 0;

    // Loop through each file to extract its data
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      
      // Get file-specific data from form data
      const mediaType = req.body[`media_${i}_type`] || 
                        (file.mimetype.startsWith('video/') ? 'video' : 'audio');
      const fileName = req.body[`media_${i}_fileName`] || file.originalname;
      const mediaSource = req.body[`media_${i}_source`] || 'downloaded';
      const duration = parseInt(req.body[`media_${i}_duration`]) || 0;
      
      // Parse AI analysis if available
      let aiAnalysis = null;
      let isReportable = false;
      let originalSeverity = 'NONE';
      let mappedSeverity = 'NONE';
      let recommendation = '';
      let reasons = [];
      let decibel = 0;
      let fileNoiseValue = 'yellow';
      let mappedNoiseLevel = 'Medium';
      let mappedNoiseValue = 'yellow';
      
      if (req.body[`media_${i}_ai_analysis`]) {
        try {
          aiAnalysis = JSON.parse(req.body[`media_${i}_ai_analysis`]);
          
          // Extract AI fields
          isReportable = aiAnalysis.is_reportable || false;
          originalSeverity = aiAnalysis.severity_name || 'NONE';
          
          // CRITICAL: Map the severity to valid enum value
          mappedSeverity = mapSeverityToEnum(originalSeverity);
          
          recommendation = aiAnalysis.recommendation || '';
          reasons = aiAnalysis.reasons || [];
          decibel = aiAnalysis.decibel || aiAnalysis.normalized_spl_db || 0;
          
          // Map severity to your color system for display
          mappedNoiseValue = mapSeverityToNoiseLevel(originalSeverity);
          mappedNoiseLevel = mapSeverityToLabel(originalSeverity);
          
          // Update the AI analysis with mapped values
          if (!aiAnalysis.noise_level) {
            aiAnalysis.noise_level = {};
          }
          aiAnalysis.noise_level.level = mappedNoiseLevel;
          aiAnalysis.noise_level.value = mappedNoiseValue;
          
          // Update the severity in aiAnalysis to the mapped value
          aiAnalysis.severity_name = mappedSeverity;
          
          // Get file-specific noise value from form data or use mapped value
          fileNoiseValue = req.body[`media_${i}_ai_noise_value`] || mappedNoiseValue;
          
          // Update statistics (use original severity for counting)
          if (isReportable) reportableCount++;
          if (originalSeverity === 'CRITICAL' || originalSeverity === 'SEVERE') severeCount++;
          
          if (decibel > 0) {
            totalDecibel += decibel;
            maxDecibel = Math.max(maxDecibel, decibel);
            minDecibel = Math.min(minDecibel, decibel);
          }
          
          // Extract distance
          if (aiAnalysis.distance && aiAnalysis.distance.meters) {
            totalDistance += aiAnalysis.distance.meters;
            distanceCount++;
          }
          
          // Collect top detections
          if (aiAnalysis.detections && aiAnalysis.detections.length > 0) {
            topDetections.push(...aiAnalysis.detections);
          }
          
        } catch (error) {
          console.error(`❌ Error parsing AI analysis for file ${i}:`, error);
        }
      }
      
      // Also get direct fields if provided
      const aiDecibel = parseFloat(req.body[`media_${i}_ai_decibel`]) || decibel;
      const aiNoiseLevel = req.body[`media_${i}_ai_noise_level`] || mappedNoiseLevel;
      const aiNoiseValue = req.body[`media_${i}_ai_noise_value`] || fileNoiseValue;
      const aiNoiseDescription = req.body[`media_${i}_ai_noise_description`] || '';
      const aiIsReportable = req.body[`media_${i}_ai_is_reportable`] === 'true' || isReportable;
      
      // Get severity from direct field and map it
      let aiSeverity = req.body[`media_${i}_ai_severity`] || originalSeverity;
      aiSeverity = mapSeverityToEnum(aiSeverity);
      
      const aiRecommendation = req.body[`media_${i}_ai_recommendation`] || recommendation;
      
      let aiReasons = [];
      if (req.body[`media_${i}_ai_reasons`]) {
        try {
          aiReasons = JSON.parse(req.body[`media_${i}_ai_reasons`]);
        } catch {
          aiReasons = reasons;
        }
      }
      
      // Get detections
      let detections = [];
      if (req.body[`media_${i}_ai_detections`]) {
        try {
          detections = JSON.parse(req.body[`media_${i}_ai_detections`]);
        } catch {
          // Try individual detection fields
          for (let j = 1; j <= 3; j++) {
            const detectionClass = req.body[`media_${i}_ai_detection_${j}_class`];
            const detectionConfidence = req.body[`media_${i}_ai_detection_${j}_confidence`];
            if (detectionClass) {
              detections.push({
                class: detectionClass,
                confidence: parseFloat(detectionConfidence) || 0
              });
            }
          }
        }
      }
      
      // Get distance data
      let distanceData = null;
      const distanceMeters = parseFloat(req.body[`media_${i}_ai_distance_meters`]);
      const distanceCategory = req.body[`media_${i}_ai_distance_category`];
      
      if (distanceMeters || distanceCategory) {
        distanceData = {
          meters: distanceMeters || 0,
          category: distanceCategory || ''
        };
      }
      
      // Add to attachments array
      attachments.push({
        url: file.path,
        type: mediaType,
        fileName: fileName,
        fileSize: file.size,
        mimeType: file.mimetype,
        duration: duration,
        source: mediaSource,
        aiResults: aiAnalysis,
        isReportable: aiIsReportable,
        severity: aiSeverity,  // Use mapped severity
        decibel: aiDecibel,
        noiseLevel: aiNoiseLevel,
        noiseValue: aiNoiseValue
      });
      
      // Store AI results for this file - USE MAPPED SEVERITY HERE
      aiResultsArray.push({
        fileIndex: i,
        fileName: fileName,
        type: mediaType,
        source: mediaSource,
        detections: detections,
        decibel: aiDecibel,
        noise_level: {
          level: aiNoiseLevel,
          value: aiNoiseValue,
          description: aiNoiseDescription
        },
        is_reportable: aiIsReportable,
        severity_name: aiSeverity,  // CRITICAL: Use mapped severity (MILD instead of MINOR)
        recommendation: aiRecommendation,
        reasons: aiReasons,
        distance: distanceData,
        duration: duration
      });
    }
    
    // Calculate AI summary
    let aiSummary = null;
    if (aiResultsArray.length > 0) {
      // Get unique top detections
      const detectionMap = new Map();
      topDetections.forEach(det => {
        if (detectionMap.has(det.class)) {
          detectionMap.set(det.class, detectionMap.get(det.class) + (det.confidence || 0));
        } else {
          detectionMap.set(det.class, det.confidence || 0);
        }
      });
      
      const sortedDetections = Array.from(detectionMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([className, confidence]) => ({ class: className, confidence }));
      
      aiSummary = {
        topDetection: sortedDetections[0]?.class || null,
        topConfidence: sortedDetections[0]?.confidence || null,
        averageDecibel: aiResultsArray.length > 0 && totalDecibel > 0 ? Math.round(totalDecibel / aiResultsArray.length) : null,
        maxDecibel: maxDecibel !== 0 ? maxDecibel : null,
        minDecibel: minDecibel !== Infinity ? minDecibel : null,
        estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
        filesAnalyzed: aiResultsArray.length,
        totalDetections: topDetections.length,
        reportableCount: reportableCount,
        severeCount: severeCount
      };
    }
    
    // Parse location data
    let parsedLocation = null;
    if (req.body.location) {
      try {
        parsedLocation = JSON.parse(req.body.location);
      } catch (error) {
        console.error("❌ Error parsing location JSON:", error);
      }
    }
    
    // Also check for individual location fields
    const locationLatitude = parsedLocation?.latitude || parseFloat(req.body.location_latitude);
    const locationLongitude = parsedLocation?.longitude || parseFloat(req.body.location_longitude);
    
    if (locationLatitude && locationLongitude) {
      parsedLocation = {
        latitude: locationLatitude,
        longitude: locationLongitude,
        address: {
          street: parsedLocation?.address?.street || req.body.location_address_street || '',
          city: parsedLocation?.address?.city || req.body.location_address_city || '',
          region: parsedLocation?.address?.region || req.body.location_address_region || '',
          country: parsedLocation?.address?.country || req.body.location_address_country || '',
          postalCode: parsedLocation?.address?.postalCode || req.body.location_address_postalCode || ''
        },
        timestamp: parsedLocation?.timestamp || req.body.location_timestamp || new Date().toISOString(),
        isManual: parsedLocation?.isManual || false
      };
    }
    
    // Determine primary reason from top detection
    let reason = aiSummary?.topDetection || 'Noise Disturbance';
    
    // Create the report with all data
    const newReport = new NoiseReport({
      userId,
      attachments,
      mediaUrl: attachments[0]?.url,
      mediaType: attachments[0]?.type,
      reason,
      comment: comment || "",
      location: parsedLocation,
      geoLocation: parsedLocation ? {
        type: "Point",
        coordinates: [parsedLocation.longitude, parsedLocation.latitude],
      } : undefined,
      noiseLevel,
      aiResults: aiResultsArray,  // This now has mapped severity values
      aiSummary,
      
      // Individual AI fields (for backward compatibility)
      ai_decibel: aiSummary?.averageDecibel || null,
      ai_noise_level: noiseLevel === 'critical' ? 'Critical' : 
                      noiseLevel === 'red' ? 'High' : 
                      noiseLevel === 'yellow' ? 'Medium' : 'Low',
      ai_noise_value: noiseLevel,
      ai_noise_description: aiSummary?.reportableCount > 0 ? 
                           (aiSummary?.severeCount > 0 ? 'Harmful noise level - Immediate action required' : 'Severe disturbance - Reportable') :
                           (noiseLevel === 'yellow' ? 'Moderate noise' : 'Mild disturbance'),
      
      // Top 3 detections from summary
      ai_detection_1_class: aiSummary?.topDetection || null,
      ai_detection_1_confidence: aiSummary?.topConfidence || null,
      ai_detection_2_class: null,
      ai_detection_2_confidence: null,
      ai_detection_3_class: null,
      ai_detection_3_confidence: null,
      
      // Distance
      ai_distance_meters: aiSummary?.estimatedDistance || null,
      ai_distance_category: aiSummary?.estimatedDistance ? 
                            (aiSummary.estimatedDistance < 10 ? 'Very Close' :
                             aiSummary.estimatedDistance < 25 ? 'Close' :
                             aiSummary.estimatedDistance < 50 ? 'Moderate' : 'Far') : null,
      
      // Audio metadata
      ai_total_duration: attachments.reduce((sum, a) => sum + (a.duration || 0), 0),
      ai_recording_duration: attachments[0]?.duration || null,
      
      // Location fields
      location_latitude: locationLatitude || null,
      location_longitude: locationLongitude || null,
      location_address_street: parsedLocation?.address?.street || null,
      location_address_city: parsedLocation?.address?.city || null,
      location_address_region: parsedLocation?.address?.region || null,
      location_address_country: parsedLocation?.address?.country || null,
      location_address_postalCode: parsedLocation?.address?.postalCode || null,
      location_timestamp: parsedLocation?.timestamp || null,
      
      // App metadata
      app_version,
      platform,
      platform_version,
      
      // Status tracking
      status: "pending",
      consecutiveDays: 1,
      adminActions: [],
      
      createdAt: timestamp || new Date().toISOString()
    });

    await newReport.save();
    console.log(`✅ Report saved with ID: ${newReport._id}`);

    // Generate admin response
    const adminResponse = generateAdminResponse(
      noiseLevel, 
      newReport.consecutiveDays, 
      newReport.status
    );

    // Prepare response
    const response = {
      message: "Noise report submitted successfully with AI analysis.",
      reportId: newReport._id,
      adminResponse,
      report: {
        id: newReport._id,
        reason: newReport.reason,
        noiseLevel: newReport.noiseLevel,
        fileCount: attachments.length,
        aiSummary: {
          filesAnalyzed: aiSummary?.filesAnalyzed || attachments.length,
          reportableFiles: reportableCount,
          severeFiles: severeCount,
          topDetection: aiSummary?.topDetection,
          averageDecibel: aiSummary?.averageDecibel,
          estimatedDistance: aiSummary?.estimatedDistance
        },
        createdAt: newReport.createdAt
      }
    };

    res.status(201).json(response);

  } catch (error) {
    console.error("❌ Error saving report:", error);
    res.status(500).json({ 
      message: "Error saving report", 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// =======================================================================
// ✅ GET: ALL REPORTS (with AI data)
// =======================================================================
router.get("/get-report", async (req, res) => {
  try {
    const reports = await NoiseReport.find().sort({ createdAt: -1 });
    
    const enrichedReports = reports.map(report => {
      const reportObj = report.toObject();
      return {
        ...reportObj,
        hasAiResults: !!(reportObj.aiResults && reportObj.aiResults.length > 0),
        fileCount: reportObj.attachments?.length || 1,
        topDetection: reportObj.aiSummary?.topDetection || reportObj.ai_detection_1_class || reportObj.reason,
        topConfidence: reportObj.aiSummary?.topConfidence || reportObj.ai_detection_1_confidence,
        averageDecibel: reportObj.aiSummary?.averageDecibel || reportObj.ai_decibel,
        estimatedDistance: reportObj.aiSummary?.estimatedDistance || reportObj.ai_distance_meters,
        reportableCount: reportObj.aiSummary?.reportableCount || 0,
        severeCount: reportObj.aiSummary?.severeCount || 0
      };
    });
    
    res.json(enrichedReports);
  } catch (error) {
    console.error("❌ Error fetching reports:", error);
    res.status(500).json({ message: "Error fetching reports" });
  }
});

// =======================================================================
// ✅ GET: SINGLE REPORT BY ID (with full AI details)
// =======================================================================
router.get("/get-report/:reportId", async (req, res) => {
  try {
    const report = await NoiseReport.findById(req.params.reportId);
    
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    
    const reportObj = report.toObject();
    const enrichedReport = {
      ...reportObj,
      hasMultipleFiles: reportObj.attachments?.length > 1,
      fileCount: reportObj.attachments?.length || 1,
      allDetections: reportObj.aiResults?.flatMap(r => r.detections || []) || [],
      allFiles: reportObj.attachments?.map(att => ({
        url: att.url,
        type: att.type,
        fileName: att.fileName,
        duration: att.duration,
        source: att.source,
        aiResults: att.aiResults
      })) || []
    };
    
    res.json(enrichedReport);
  } catch (error) {
    console.error("❌ Error fetching report:", error);
    res.status(500).json({ message: "Error fetching report" });
  }
});

// =======================================================================
// ✅ GET: MAP DATA (CLUSTERING)
// =======================================================================
router.get("/map-data", async (req, res) => {
  try {
    const result = await NoiseReport.aggregate([
      {
        $match: {
          "geoLocation.coordinates": { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            lng: { $arrayElemAt: ["$geoLocation.coordinates", 0] },
            lat: { $arrayElemAt: ["$geoLocation.coordinates", 1] },
          },
          count: { $sum: 1 },
          criticalCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "critical"] }, 1, 0] } },
          redCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "red"] }, 1, 0] } },
          yellowCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "yellow"] }, 1, 0] } },
          greenCount: { $sum: { $cond: [{ $eq: ["$noiseLevel", "green"] }, 1, 0] } },
          topDetections: { $push: "$ai_detection_1_class" },
          averageDecibel: { $avg: "$ai_decibel" },
          reportIds: { $push: "$_id" }
        },
      },
      {
        $project: {
          _id: 0,
          coordinates: ["$_id.lng", "$_id.lat"],
          count: 1,
          noiseLevels: {
            critical: "$criticalCount",
            red: "$redCount",
            yellow: "$yellowCount",
            green: "$greenCount"
          },
          mostCommonSound: {
            $arrayElemAt: [
              { $objectToArray: { 
                $arrayToObject: {
                  $map: {
                    input: { $setUnion: ["$topDetections"] },
                    as: "detection",
                    in: {
                      k: "$$detection",
                      v: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
                    }
                  }
                }
              }},
              0
            ]
          },
          avgDecibel: { $round: ["$averageDecibel", 1] },
          reportIds: 1
        },
      },
    ]);

    res.json(result);
  } catch (err) {
    console.error("❌ Map data error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// =======================================================================
// ⭐ GET: SINGLE USER — FETCH OWN REPORTS
// =======================================================================
router.get("/get-user-report/:userId", async (req, res) => {
  try {
    const reports = await NoiseReport.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });

    const enrichedReports = reports.map(report => {
      const reportObj = report.toObject();
      return {
        ...reportObj,
        fileCount: reportObj.attachments?.length || 1,
        topAiDetection: reportObj.aiSummary?.topDetection || reportObj.ai_detection_1_class,
        topConfidence: reportObj.aiSummary?.topConfidence || reportObj.ai_detection_1_confidence,
        averageDecibel: reportObj.aiSummary?.averageDecibel || reportObj.ai_decibel,
        estimatedDistance: reportObj.aiSummary?.estimatedDistance || reportObj.ai_distance_meters,
        isReportable: (reportObj.aiSummary?.reportableCount || 0) > 0,
        allDetections: reportObj.aiResults?.flatMap(r => r.detections || []) || []
      };
    });

    res.json({
      message: "User reports fetched.",
      count: reports.length,
      reports: enrichedReports,
    });
  } catch (err) {
    console.error("❌ Error fetching user reports:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// =======================================================================
// ✅ PUT: UPDATE REPORT STATUS
// =======================================================================
router.put("/update-status/:reportId", async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    if (!["monitoring", "action_required", "resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const updatedReport = await NoiseReport.findByIdAndUpdate(
      reportId,
      { 
        status,
        updatedAt: new Date().toISOString()
      },
      { new: true }
    );

    if (!updatedReport) {
      return res.status(404).json({ message: "Report not found." });
    }

    const adminResponse = generateAdminResponse(
      updatedReport.noiseLevel,
      updatedReport.consecutiveDays,
      status
    );

    res.status(200).json({
      message: "Status updated successfully",
      adminResponse,
      report: {
        id: updatedReport._id,
        status: updatedReport.status,
        noiseLevel: updatedReport.noiseLevel,
        updatedAt: updatedReport.updatedAt
      },
    });
  } catch (error) {
    console.error("❌ Error updating status:", error);
    res.status(500).json({ message: "Error updating status", error: error.message });
  }
});

// =======================================================================
// ✅ GET: TOTAL REPORTS COUNT
// =======================================================================
router.get("/total-reports", async (req, res) => {
  try {
    const total = await NoiseReport.countDocuments();
    const byNoiseLevel = await NoiseReport.aggregate([
      {
        $group: {
          _id: "$noiseLevel",
          count: { $sum: 1 }
        }
      }
    ]);
    
    const byStatus = await NoiseReport.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);
    
    const byReportable = await NoiseReport.aggregate([
      {
        $match: {
          "aiSummary.reportableCount": { $gt: 0 }
        }
      },
      {
        $count: "reportableCount"
      }
    ]);
    
    res.json({ 
      totalReports: total,
      byNoiseLevel: byNoiseLevel.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
      byStatus: byStatus.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}),
      reportableReports: byReportable[0]?.reportableCount || 0
    });
  } catch (error) {
    console.error("❌ Error counting reports:", error);
    res.status(500).json({ message: "Error counting reports" });
  }
});

// =======================================================================
// ✅ GET: AI STATISTICS
// =======================================================================
router.get("/ai-statistics", async (req, res) => {
  try {
    const stats = await NoiseReport.aggregate([
      {
        $match: {
          $or: [
            { "aiSummary.filesAnalyzed": { $gt: 0 } },
            { ai_decibel: { $exists: true, $ne: null } }
          ]
        }
      },
      {
        $group: {
          _id: null,
          totalReportsWithAi: { $sum: 1 },
          averageDecibel: { $avg: "$aiSummary.averageDecibel" },
          maxDecibel: { $max: "$aiSummary.maxDecibel" },
          minDecibel: { $min: "$aiSummary.minDecibel" },
          averageDistance: { $avg: "$aiSummary.estimatedDistance" },
          totalDetections: { $sum: "$aiSummary.totalDetections" },
          totalReportableFiles: { $sum: "$aiSummary.reportableCount" },
          totalSevereFiles: { $sum: "$aiSummary.severeCount" },
          topDetections: { $push: "$aiSummary.topDetection" }
        }
      },
      {
        $project: {
          _id: 0,
          totalReportsWithAi: 1,
          averageDecibel: { $round: ["$averageDecibel", 1] },
          maxDecibel: 1,
          minDecibel: 1,
          averageDistance: { $round: ["$averageDistance", 1] },
          totalDetections: 1,
          totalReportableFiles: 1,
          totalSevereFiles: 1,
          topDetectionFrequency: { 
            $slice: [ 
              { 
                $map: {
                  input: { $setUnion: ["$topDetections"] },
                  as: "detection",
                  in: {
                    class: "$$detection",
                    count: { $size: { $filter: { input: "$topDetections", as: "d", cond: { $eq: ["$$d", "$$detection"] } } } }
                  }
                }
              },
              10
            ]
          }
        }
      }
    ]);

    const noiseLevelDist = await NoiseReport.aggregate([
      {
        $match: {
          ai_decibel: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: "$noiseLevel",
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      ...(stats[0] || { 
        totalReportsWithAi: 0,
        message: "No AI-analyzed reports yet" 
      }),
      noiseLevelDistribution: noiseLevelDist.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {})
    });
  } catch (error) {
    console.error("❌ Error fetching AI stats:", error);
    res.status(500).json({ message: "Error fetching AI statistics" });
  }
});

// =======================================================================
// ✅ GET: RECENT DETECTIONS
// =======================================================================
router.get("/recent-detections", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    
    const recentDetections = await NoiseReport.aggregate([
      {
        $match: {
          ai_detection_1_class: { $exists: true, $ne: null }
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $limit: limit
      },
      {
        $project: {
          _id: 1,
          createdAt: 1,
          noiseLevel: 1,
          detection1: { class: "$ai_detection_1_class", confidence: "$ai_detection_1_confidence" },
          detection2: { class: "$ai_detection_2_class", confidence: "$ai_detection_2_confidence" },
          detection3: { class: "$ai_detection_3_class", confidence: "$ai_detection_3_confidence" },
          decibel: "$ai_decibel",
          distance: "$ai_distance_meters",
          isReportable: { $gt: ["$aiSummary.reportableCount", 0] },
          location: {
            city: "$location_address_city",
            street: "$location_address_street",
            coordinates: "$geoLocation.coordinates"
          },
          fileCount: { $size: "$attachments" }
        }
      }
    ]);
    
    res.json(recentDetections);
  } catch (error) {
    console.error("❌ Error fetching recent detections:", error);
    res.status(500).json({ message: "Error fetching recent detections" });
  }
});

module.exports = router;