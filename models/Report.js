// const mongoose = require("mongoose");

// const noiseReportSchema = new mongoose.Schema({
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//     required: true
//   },

//   mediaUrl: { type: String, required: true },
//   mediaType: {
//     type: String,
//     enum: ["audio", "video"],
//     required: true
//   },

//   reason: { type: String, required: true },
//   comment: { type: String, default: "" },

//   location: {
//     latitude: Number,
//     longitude: Number,
//     address: mongoose.Schema.Types.Mixed
//   },

//   geoLocation: {
//     type: { type: String, enum: ["Point"], default: "Point" },
//     coordinates: {
//       type: [Number],
//       required: true,
//       validate: {
//         validator: (v) => v.length === 2,
//         message: "Coordinates must be [longitude, latitude]"
//       }
//     }
//   },

//   noiseLevel: {
//     type: String,
//     enum: ["red", "yellow", "green"],
//     required: true
//   },

//   consecutiveDays: { type: Number, default: 1 },

//   status: {
//     type: String,
//     enum: ["pending","monitoring", "action_required", "resolved"],
//     default: "pending"
//   },

//   adminActions: [
//     {
//       action: {
//         type: String,
//         enum: ["Confirmed", "Officer Assigned", "Warning Issued", "Completed"],
//         required: false
//       },
//       note: { type: String, default: "" },
//       timestamp: { type: Date, default: Date.now }
//     }
//   ],

//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });

// // Auto-update timestamp
// noiseReportSchema.pre("save", function (next) {
//   this.updatedAt = Date.now();
//   next();
// });

// // Indexes
// noiseReportSchema.index({ geoLocation: "2dsphere" });
// noiseReportSchema.index({ status: 1 });
// noiseReportSchema.index({ userId: 1 });
// noiseReportSchema.index({ noiseLevel: 1 });

// module.exports = mongoose.model("NoiseReport", noiseReportSchema);



// const mongoose = require("mongoose");

// // Schema for individual AI detection results
// const aiDetectionSchema = new mongoose.Schema({
//   class: { type: String, required: true },
//   confidence: { type: Number, required: true, min: 0, max: 1 },
//   rank: { type: Number, required: true }
// });

// // Schema for AI results per file
// const aiFileResultSchema = new mongoose.Schema({
//   fileIndex: { type: Number, required: true },
//   fileName: { type: String },
//   fileType: { 
//     type: String, 
//     enum: ["audio", "video"],
//     required: true 
//   },
//   detections: [aiDetectionSchema], // Array of all detected sounds
//   decibel: { type: Number, min: 0, max: 120 },
//   noise_level: {
//     level: { type: String, enum: ["Low", "Medium", "High"] },
//     value: { type: String, enum: ["green", "yellow", "red"] },
//     description: String,
//     range: String
//   },
//   distance: {
//     meters: Number,
//     category: { type: String, enum: ["Very Close", "Close", "Moderate", "Far", "Very Far"] },
//     description: String,
//     icon: String,
//     reference_sound: String,
//     reference_db: Number
//   },
//   processing_time: Number
// });

// // Updated main noise report schema
// const noiseReportSchema = new mongoose.Schema({
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//     required: true
//   },

//   // Multiple files support
//   attachments: [{
//     url: { type: String, required: true },
//     type: { type: String, enum: ["audio", "video"], required: true },
//     duration: Number,
//     fileName: String,
//     fileSize: Number,
//     mimeType: String
//   }],

//   // Keep for backward compatibility (single file)
//   mediaUrl: { type: String },
//   mediaType: {
//     type: String,
//     enum: ["audio", "video"]
//   },

//   reason: { type: String, required: true },
//   comment: { type: String, default: "" },

//   location: {
//     latitude: Number,
//     longitude: Number,
//     address: mongoose.Schema.Types.Mixed,
//     timestamp: Date
//   },

//   geoLocation: {
//     type: { type: String, enum: ["Point"], default: "Point" },
//     coordinates: {
//       type: [Number],
//       required: true,
//       validate: {
//         validator: (v) => v.length === 2,
//         message: "Coordinates must be [longitude, latitude]"
//       }
//     }
//   },

//   noiseLevel: {
//     type: String,
//     enum: ["red", "yellow", "green"],
//     required: true
//   },

//   // AI Results for all files
//   aiResults: [aiFileResultSchema], // Array of AI results per file
  
//   // Summary stats from AI (for quick filtering/display)
//   aiSummary: {
//     topDetection: { type: String }, // Most confident detection across all files
//     averageDecibel: { type: Number },
//     maxDecibel: { type: Number },
//     minDecibel: { type: Number },
//     estimatedDistance: { type: Number },
//     filesAnalyzed: { type: Number, default: 0 }
//   },

//   consecutiveDays: { type: Number, default: 1 },

//   status: {
//     type: String,
//     enum: ["pending", "monitoring", "action_required", "resolved"],
//     default: "pending"
//   },

//   adminActions: [
//     {
//       action: {
//         type: String,
//         enum: ["Confirmed", "Officer Assigned", "Warning Issued", "Completed"],
//         required: false
//       },
//       note: { type: String, default: "" },
//       timestamp: { type: Date, default: Date.now }
//     }
//   ],

//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });

// // Auto-update timestamp
// noiseReportSchema.pre("save", function (next) {
//   this.updatedAt = Date.now();
  
//   // Calculate AI summary before saving
//   if (this.aiResults && this.aiResults.length > 0) {
//     const validResults = this.aiResults.filter(r => r.detections && r.detections.length > 0);
    
//     if (validResults.length > 0) {
//       // Get top detection (highest confidence across all files)
//       let topConfidence = 0;
//       let topDetection = null;
//       let totalDecibel = 0;
//       let maxDecibel = 0;
//       let minDecibel = Infinity;
//       let totalDistance = 0;
//       let distanceCount = 0;
      
//       validResults.forEach(result => {
//         // Track decibel stats
//         if (result.decibel) {
//           totalDecibel += result.decibel;
//           maxDecibel = Math.max(maxDecibel, result.decibel);
//           minDecibel = Math.min(minDecibel, result.decibel);
//         }
        
//         // Track distance
//         if (result.distance?.meters) {
//           totalDistance += result.distance.meters;
//           distanceCount++;
//         }
        
//         // Find top detection
//         if (result.detections && result.detections.length > 0) {
//           const fileTop = result.detections[0];
//           if (fileTop.confidence > topConfidence) {
//             topConfidence = fileTop.confidence;
//             topDetection = fileTop.class;
//           }
//         }
//       });
      
//       this.aiSummary = {
//         topDetection: topDetection,
//         averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
//         maxDecibel: maxDecibel !== 0 ? maxDecibel : null,
//         minDecibel: minDecibel !== Infinity ? minDecibel : null,
//         estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
//         filesAnalyzed: validResults.length
//       };
//     }
//   }
  
//   next();
// });

// // Indexes
// noiseReportSchema.index({ geoLocation: "2dsphere" });
// noiseReportSchema.index({ status: 1 });
// noiseReportSchema.index({ userId: 1 });
// noiseReportSchema.index({ noiseLevel: 1 });
// noiseReportSchema.index({ "aiSummary.topDetection": 1 });
// noiseReportSchema.index({ "aiSummary.averageDecibel": 1 });

// module.exports = mongoose.model("NoiseReport", noiseReportSchema);


// const mongoose = require("mongoose");

// // Schema for individual AI detection results
// const aiDetectionSchema = new mongoose.Schema({
//   class: { type: String, required: true },
//   confidence: { type: Number, required: true, min: 0, max: 1 },
//   rank: { type: Number, required: true }
// });

// // Helper function to map noise levels
// const mapNoiseLevelToValue = (level) => {
//   const mapping = {
//     'critical': 'red',
//     'Critical': 'red',
//     'high': 'red',
//     'High': 'red',
//     'medium': 'yellow',
//     'Medium': 'yellow',
//     'low': 'green',
//     'Low': 'green'
//   };
//   return mapping[level] || level || 'yellow';
// };

// const mapNoiseLevelToLevel = (level) => {
//   const mapping = {
//     'critical': 'High',
//     'Critical': 'High',
//     'high': 'High',
//     'High': 'High',
//     'medium': 'Medium',
//     'Medium': 'Medium',
//     'low': 'Low',
//     'Low': 'Low'
//   };
//   return mapping[level] || level || 'Medium';
// };

// // Schema for AI results per file - UPDATED to handle all possible values
// const aiFileResultSchema = new mongoose.Schema({
//   fileIndex: { type: Number, required: true },
//   detections: [aiDetectionSchema],
//   decibel: { type: Number, min: 0, max: 120 },
//   noise_level: {
//     level: { 
//       type: String, 
//       enum: ["Low", "Medium", "High", "Critical"], // Added Critical
//       default: "Medium"
//     },
//     value: { 
//       type: String, 
//       enum: ["green", "yellow", "red", "critical"], // Added critical
//       default: "yellow"
//     },
//     description: String,
//     range: String
//   },
//   distance: {
//     meters: Number,
//     category: { 
//       type: String, 
//       enum: ["Very Close", "Close", "Moderate", "Far", "Very Far", "Unknown"],
//       default: "Unknown"
//     },
//     description: String,
//     icon: String,
//     reference_sound: String,
//     reference_db: Number
//   },
//   processing_time: Number
// });

// // Updated main noise report schema
// const noiseReportSchema = new mongoose.Schema({
//   userId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//     required: true
//   },

//   // Multiple files support
//   attachments: [{
//     url: { type: String, required: true },
//     type: { type: String, enum: ["audio", "video"], required: true },
//     duration: Number,
//     fileName: String,
//     fileSize: Number,
//     mimeType: String,
//     publicId: String,
//     cloudinaryUrl: String
//   }],

//   // Keep for backward compatibility (single file)
//   mediaUrl: { type: String },
//   mediaType: {
//     type: String,
//     enum: ["audio", "video"]
//   },

//   // Reason is now ONLY from AI top detection, not user-selected
//   reason: { type: String, required: true }, // This will be the top AI detection class

//   comment: { type: String, default: "" }, // User's optional comment

//   location: {
//     latitude: Number,
//     longitude: Number,
//     address: {
//       street: String,
//       city: String,
//       region: String,
//       country: String,
//       postalCode: String,
//       name: String,
//       district: String,
//       isoCountryCode: String,
//       subregion: String,
//       timezone: String
//     },
//     timestamp: Date
//   },

//   geoLocation: {
//     type: { type: String, enum: ["Point"], default: "Point" },
//     coordinates: {
//       type: [Number],
//       required: false,
//       validate: {
//         validator: (v) => !v || v.length === 2,
//         message: "Coordinates must be [longitude, latitude]"
//       }
//     }
//   },

//   noiseLevel: {
//     type: String,
//     enum: ["green", "yellow", "red", "critical"], // Added critical
//     required: true,
//     default: "yellow"
//   },

//   // Complete AI Results from Flask service
//   aiResults: [aiFileResultSchema], // Array of AI results per file
  
//   // Store the complete original AI response for reference
//   rawAiResponse: { type: mongoose.Schema.Types.Mixed },
  
//   // Summary stats from AI (for quick filtering/display)
//   aiSummary: {
//     topDetection: { type: String },
//     topConfidence: { type: Number, min: 0, max: 1 },
//     averageDecibel: { type: Number },
//     maxDecibel: { type: Number },
//     minDecibel: { type: Number },
//     estimatedDistance: { type: Number },
//     distanceCategory: { type: String, enum: ["Very Close", "Close", "Moderate", "Far", "Very Far", "Unknown"] },
//     filesAnalyzed: { type: Number, default: 0 },
//     totalDetections: { type: Number, default: 0 }
//   },

//   // Individual AI fields for easy querying (from formData)
//   ai_decibel: { type: Number },
//   ai_noise_level: { type: String },
//   ai_noise_value: { type: String, enum: ["green", "yellow", "red", "critical"] }, // Added critical
//   ai_noise_description: { type: String },
  
//   // Top 3 detections as separate fields
//   ai_detection_1_class: { type: String },
//   ai_detection_1_confidence: { type: Number },
//   ai_detection_2_class: { type: String },
//   ai_detection_2_confidence: { type: Number },
//   ai_detection_3_class: { type: String },
//   ai_detection_3_confidence: { type: Number },
  
//   // Distance fields
//   ai_distance_meters: { type: Number },
//   ai_distance_category: { type: String },
//   ai_distance_description: { type: String },
//   ai_distance_icon: { type: String },
//   ai_distance_reference_sound: { type: String },
//   ai_distance_reference_db: { type: Number },
  
//   // Audio metadata
//   ai_total_duration: { type: Number },
//   ai_recording_duration: { type: Number },

//   // Individual location fields (from formData)
//   location_latitude: { type: Number },
//   location_longitude: { type: Number },
//   location_address_street: { type: String },
//   location_address_city: { type: String },
//   location_address_region: { type: String },
//   location_address_country: { type: String },
//   location_address_postalCode: { type: String },
//   location_timestamp: { type: Date },

//   // App metadata
//   app_version: { type: String },
//   platform: { type: String, enum: ["ios", "android", "web"] },
//   platform_version: { type: String },

//   consecutiveDays: { type: Number, default: 1 },

//   status: {
//     type: String,
//     enum: ["pending", "monitoring", "action_required", "resolved"],
//     default: "pending"
//   },

//   adminActions: [
//     {
//       action: {
//         type: String,
//         enum: ["Confirmed", "Officer Assigned", "Warning Issued", "Completed"],
//         required: false
//       },
//       note: { type: String, default: "" },
//       timestamp: { type: Date, default: Date.now }
//     }
//   ],

//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });

// // Pre-save middleware to normalize and map noise level values
// noiseReportSchema.pre("save", function (next) {
//   this.updatedAt = Date.now();
  
//   // Normalize noise level values
//   if (this.noiseLevel) {
//     // Map any incoming values to the correct enum
//     const noiseMap = {
//       'critical': 'critical',
//       'Critical': 'critical',
//       'red': 'red',
//       'Red': 'red',
//       'yellow': 'yellow',
//       'Yellow': 'yellow',
//       'green': 'green',
//       'Green': 'green'
//     };
//     this.noiseLevel = noiseMap[this.noiseLevel] || this.noiseLevel;
//   }
  
//   // Normalize AI results noise levels
//   if (this.aiResults && this.aiResults.length > 0) {
//     this.aiResults = this.aiResults.map(result => {
//       if (result.noise_level) {
//         // Map value field
//         if (result.noise_level.value) {
//           const valueMap = {
//             'critical': 'critical',
//             'Critical': 'critical',
//             'red': 'red',
//             'Red': 'red',
//             'yellow': 'yellow',
//             'Yellow': 'yellow',
//             'green': 'green',
//             'Green': 'green'
//           };
//           result.noise_level.value = valueMap[result.noise_level.value] || result.noise_level.value;
//         }
        
//         // Map level field
//         if (result.noise_level.level) {
//           const levelMap = {
//             'critical': 'Critical',
//             'Critical': 'Critical',
//             'high': 'High',
//             'High': 'High',
//             'medium': 'Medium',
//             'Medium': 'Medium',
//             'low': 'Low',
//             'Low': 'Low'
//           };
//           result.noise_level.level = levelMap[result.noise_level.level] || result.noise_level.level;
//         }
//       }
//       return result;
//     });
//   }
  
//   // Calculate AI summary before saving
//   if (this.aiResults && this.aiResults.length > 0) {
//     const validResults = this.aiResults.filter(r => r.detections && r.detections.length > 0);
    
//     if (validResults.length > 0) {
//       // Get top detection (highest confidence across all files)
//       let topConfidence = 0;
//       let topDetection = null;
//       let totalDecibel = 0;
//       let maxDecibel = 0;
//       let minDecibel = Infinity;
//       let totalDistance = 0;
//       let distanceCount = 0;
//       let totalDetections = 0;
      
//       validResults.forEach(result => {
//         // Track decibel stats
//         if (result.decibel) {
//           totalDecibel += result.decibel;
//           maxDecibel = Math.max(maxDecibel, result.decibel);
//           minDecibel = Math.min(minDecibel, result.decibel);
//         }
        
//         // Track distance
//         if (result.distance?.meters) {
//           totalDistance += result.distance.meters;
//           distanceCount++;
//         }
        
//         // Count total detections
//         if (result.detections) {
//           totalDetections += result.detections.length;
//         }
        
//         // Find top detection
//         if (result.detections && result.detections.length > 0) {
//           const fileTop = result.detections[0];
//           if (fileTop.confidence > topConfidence) {
//             topConfidence = fileTop.confidence;
//             topDetection = fileTop.class;
//           }
//         }
//       });
      
//       // Get distance category from the best result
//       let distanceCategory = null;
//       if (distanceCount > 0) {
//         const bestResult = validResults.find(r => r.distance?.meters) || validResults[0];
//         distanceCategory = bestResult.distance?.category;
//       }
      
//       this.aiSummary = {
//         topDetection: topDetection,
//         topConfidence: topConfidence > 0 ? topConfidence : null,
//         averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
//         maxDecibel: maxDecibel !== 0 ? maxDecibel : null,
//         minDecibel: minDecibel !== Infinity ? minDecibel : null,
//         estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
//         distanceCategory: distanceCategory,
//         filesAnalyzed: validResults.length,
//         totalDetections: totalDetections
//       };
//     }
//   }
  
//   // Update geoLocation from location data if available
//   if (this.location && this.location.latitude && this.location.longitude) {
//     this.geoLocation = {
//       type: "Point",
//       coordinates: [this.location.longitude, this.location.latitude]
//     };
//   } else if (this.location_latitude && this.location_longitude) {
//     this.geoLocation = {
//       type: "Point",
//       coordinates: [this.location_longitude, this.location_latitude]
//     };
//   }
  
//   // Ensure reason is set from AI if not already set
//   if (!this.reason && this.aiSummary?.topDetection) {
//     this.reason = this.aiSummary.topDetection;
//   } else if (!this.reason && this.ai_detection_1_class) {
//     this.reason = this.ai_detection_1_class;
//   }
  
//   // Set default noiseLevel if not provided
//   if (!this.noiseLevel) {
//     this.noiseLevel = "yellow";
//   }
  
//   next();
// });

// // Indexes for efficient queries
// noiseReportSchema.index({ geoLocation: "2dsphere" });
// noiseReportSchema.index({ status: 1 });
// noiseReportSchema.index({ userId: 1 });
// noiseReportSchema.index({ noiseLevel: 1 });
// noiseReportSchema.index({ createdAt: -1 });
// noiseReportSchema.index({ "aiSummary.topDetection": 1 });
// noiseReportSchema.index({ "aiSummary.averageDecibel": 1 });
// noiseReportSchema.index({ "aiSummary.estimatedDistance": 1 });
// noiseReportSchema.index({ ai_detection_1_class: 1 });
// noiseReportSchema.index({ ai_distance_category: 1 });
// noiseReportSchema.index({ location_address_city: 1 });

// // Compound indexes for common queries
// noiseReportSchema.index({ userId: 1, createdAt: -1 });
// noiseReportSchema.index({ status: 1, noiseLevel: 1 });
// noiseReportSchema.index({ "aiSummary.topDetection": 1, createdAt: -1 });

// module.exports = mongoose.model("NoiseReport", noiseReportSchema);

const mongoose = require("mongoose");

// Schema for individual AI detection results
const aiDetectionSchema = new mongoose.Schema({
  class: { type: String, required: true },
  confidence: { type: Number, required: true, min: 0, max: 1 },
  rank: { type: Number, required: true }
});

// Helper function to map noise levels
const mapNoiseLevelToValue = (level) => {
  const mapping = {
    'critical': 'critical',
    'Critical': 'critical',
    'high': 'red',
    'High': 'red',
    'medium': 'yellow',
    'Medium': 'yellow',
    'low': 'green',
    'Low': 'green'
  };
  return mapping[level] || level || 'yellow';
};

const mapNoiseLevelToLevel = (level) => {
  const mapping = {
    'critical': 'Critical',
    'Critical': 'Critical',
    'high': 'High',
    'High': 'High',
    'medium': 'Medium',
    'Medium': 'Medium',
    'low': 'Low',
    'Low': 'Low'
  };
  return mapping[level] || level || 'Medium';
};

// Schema for AI results per file - UPDATED to handle all possible values
const aiFileResultSchema = new mongoose.Schema({
  fileIndex: { type: Number, required: true },
  fileName: { type: String }, // Added to store file name per result
  type: { type: String, enum: ["audio", "video"] }, // Added file type
  source: { type: String, enum: ["live", "downloaded"] }, // Added source tracking
  detections: [aiDetectionSchema],
  decibel: { type: Number, min: 0, max: 120 },
  is_reportable: { type: Boolean, default: false }, // Added is_reportable flag
  severity_name: { type: String, enum: ["NONE", "MILD", "MODERATE", "SEVERE", "CRITICAL"], default: "NONE" }, // Added severity
  recommendation: { type: String }, // Added recommendation text
  reasons: [{ type: String }], // Added reasons array
  noise_level: {
    level: { 
      type: String, 
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium"
    },
    value: { 
      type: String, 
      enum: ["green", "yellow", "red", "critical"],
      default: "yellow"
    },
    description: String,
    range: String
  },
  distance: {
    meters: Number,
    category: { 
      type: String, 
      enum: ["Very Close", "Close", "Moderate", "Far", "Very Far", "Unknown"],
      default: "Unknown"
    },
    description: String,
    icon: String,
    reference_sound: String,
    reference_db: Number
  },
  processing_time: Number,
  duration: { type: Number } // Added duration per file
});

// Updated main noise report schema
const noiseReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // Multiple files support - updated with more fields
  attachments: [{
    url: { type: String, required: true },
    type: { type: String, enum: ["audio", "video"], required: true },
    duration: Number,
    fileName: String,
    fileSize: Number,
    mimeType: String,
    source: { type: String, enum: ["live", "downloaded"] }, // Added source
    publicId: String,
    cloudinaryUrl: String,
    aiResults: { type: mongoose.Schema.Types.Mixed }, // Store AI results per file
    isReportable: { type: Boolean, default: false }, // Added per-file reportable flag
    severity: { type: String }, // Added per-file severity
    decibel: { type: Number } // Added per-file decibel
  }],

  // Keep for backward compatibility (single file)
  mediaUrl: { type: String },
  mediaType: {
    type: String,
    enum: ["audio", "video"]
  },

  // Reason is now ONLY from AI top detection, not user-selected
  reason: { type: String, required: true }, // This will be the top AI detection class

  comment: { type: String, default: "" }, // User's optional comment

  location: {
    latitude: Number,
    longitude: Number,
    address: {
      street: String,
      city: String,
      region: String,
      country: String,
      postalCode: String,
      name: String,
      district: String,
      isoCountryCode: String,
      subregion: String,
      timezone: String
    },
    timestamp: Date,
    isManual: { type: Boolean, default: false } // Added to track manual location
  },

  geoLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: {
      type: [Number],
      required: false,
      validate: {
        validator: (v) => !v || v.length === 2,
        message: "Coordinates must be [longitude, latitude]"
      }
    }
  },

  noiseLevel: {
    type: String,
    enum: ["green", "yellow", "red", "critical"],
    required: true,
    default: "yellow"
  },

  // Complete AI Results from Flask service
  aiResults: [aiFileResultSchema], // Array of AI results per file
  
  // Store the complete original AI response for reference
  rawAiResponse: { type: mongoose.Schema.Types.Mixed },
  
  // Summary stats from AI (for quick filtering/display)
  aiSummary: {
    topDetection: { type: String },
    topConfidence: { type: Number, min: 0, max: 1 },
    averageDecibel: { type: Number },
    maxDecibel: { type: Number },
    minDecibel: { type: Number },
    estimatedDistance: { type: Number },
    distanceCategory: { type: String, enum: ["Very Close", "Close", "Moderate", "Far", "Very Far", "Unknown"] },
    filesAnalyzed: { type: Number, default: 0 },
    totalDetections: { type: Number, default: 0 },
    reportableCount: { type: Number, default: 0 }, // Added reportable count
    severeCount: { type: Number, default: 0 } // Added severe count (CRITICAL + SEVERE)
  },

  // Individual AI fields for easy querying (from formData)
  ai_decibel: { type: Number },
  ai_noise_level: { type: String },
  ai_noise_value: { type: String, enum: ["green", "yellow", "red", "critical"] },
  ai_noise_description: { type: String },
  
  // Top 3 detections as separate fields
  ai_detection_1_class: { type: String },
  ai_detection_1_confidence: { type: Number },
  ai_detection_2_class: { type: String },
  ai_detection_2_confidence: { type: Number },
  ai_detection_3_class: { type: String },
  ai_detection_3_confidence: { type: Number },
  
  // Distance fields
  ai_distance_meters: { type: Number },
  ai_distance_category: { type: String },
  ai_distance_description: { type: String },
  ai_distance_icon: { type: String },
  ai_distance_reference_sound: { type: String },
  ai_distance_reference_db: { type: Number },
  
  // Audio metadata
  ai_total_duration: { type: Number },
  ai_recording_duration: { type: Number },

  // Individual location fields (from formData)
  location_latitude: { type: Number },
  location_longitude: { type: Number },
  location_address_street: { type: String },
  location_address_city: { type: String },
  location_address_region: { type: String },
  location_address_country: { type: String },
  location_address_postalCode: { type: String },
  location_timestamp: { type: Date },
  location_is_manual: { type: Boolean, default: false }, // Added manual location flag

  // App metadata
  app_version: { type: String },
  platform: { type: String, enum: ["ios", "android", "web"] },
  platform_version: { type: String },

  consecutiveDays: { type: Number, default: 1 },

  status: {
    type: String,
    enum: ["pending", "monitoring", "action_required", "resolved"],
    default: "pending"
  },

  adminActions: [
    {
      action: {
        type: String,
        enum: ["Confirmed", "Officer Assigned", "Warning Issued", "Completed"],
        required: false
      },
      note: { type: String, default: "" },
      timestamp: { type: Date, default: Date.now }
    }
  ],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Pre-save middleware to normalize and map noise level values
noiseReportSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  
  // Normalize noise level values
  if (this.noiseLevel) {
    const noiseMap = {
      'critical': 'critical',
      'Critical': 'critical',
      'red': 'red',
      'Red': 'red',
      'yellow': 'yellow',
      'Yellow': 'yellow',
      'green': 'green',
      'Green': 'green'
    };
    this.noiseLevel = noiseMap[this.noiseLevel] || this.noiseLevel;
  }
  
  // Normalize AI results noise levels
  if (this.aiResults && this.aiResults.length > 0) {
    this.aiResults = this.aiResults.map(result => {
      if (result.noise_level) {
        if (result.noise_level.value) {
          const valueMap = {
            'critical': 'critical',
            'Critical': 'critical',
            'red': 'red',
            'Red': 'red',
            'yellow': 'yellow',
            'Yellow': 'yellow',
            'green': 'green',
            'Green': 'green'
          };
          result.noise_level.value = valueMap[result.noise_level.value] || result.noise_level.value;
        }
        
        if (result.noise_level.level) {
          const levelMap = {
            'critical': 'Critical',
            'Critical': 'Critical',
            'high': 'High',
            'High': 'High',
            'medium': 'Medium',
            'Medium': 'Medium',
            'low': 'Low',
            'Low': 'Low'
          };
          result.noise_level.level = levelMap[result.noise_level.level] || result.noise_level.level;
        }
      }
      return result;
    });
  }
  
  // Calculate AI summary before saving
  if (this.aiResults && this.aiResults.length > 0) {
    const validResults = this.aiResults.filter(r => r.detections && r.detections.length > 0);
    
    if (validResults.length > 0) {
      let topConfidence = 0;
      let topDetection = null;
      let totalDecibel = 0;
      let maxDecibel = 0;
      let minDecibel = Infinity;
      let totalDistance = 0;
      let distanceCount = 0;
      let totalDetections = 0;
      let reportableCount = 0;
      let severeCount = 0;
      
      validResults.forEach(result => {
        // Track reportable stats
        if (result.is_reportable) {
          reportableCount++;
          if (result.severity_name === 'CRITICAL' || result.severity_name === 'SEVERE') {
            severeCount++;
          }
        }
        
        // Track decibel stats
        if (result.decibel) {
          totalDecibel += result.decibel;
          maxDecibel = Math.max(maxDecibel, result.decibel);
          minDecibel = Math.min(minDecibel, result.decibel);
        }
        
        // Track distance
        if (result.distance?.meters) {
          totalDistance += result.distance.meters;
          distanceCount++;
        }
        
        // Count total detections
        if (result.detections) {
          totalDetections += result.detections.length;
        }
        
        // Find top detection
        if (result.detections && result.detections.length > 0) {
          const fileTop = result.detections[0];
          if (fileTop.confidence > topConfidence) {
            topConfidence = fileTop.confidence;
            topDetection = fileTop.class;
          }
        }
      });
      
      let distanceCategory = null;
      if (distanceCount > 0) {
        const bestResult = validResults.find(r => r.distance?.meters) || validResults[0];
        distanceCategory = bestResult.distance?.category;
      }
      
      this.aiSummary = {
        topDetection: topDetection,
        topConfidence: topConfidence > 0 ? topConfidence : null,
        averageDecibel: validResults.length > 0 ? Math.round(totalDecibel / validResults.length) : null,
        maxDecibel: maxDecibel !== 0 ? maxDecibel : null,
        minDecibel: minDecibel !== Infinity ? minDecibel : null,
        estimatedDistance: distanceCount > 0 ? Math.round(totalDistance / distanceCount) : null,
        distanceCategory: distanceCategory,
        filesAnalyzed: validResults.length,
        totalDetections: totalDetections,
        reportableCount: reportableCount,
        severeCount: severeCount
      };
    }
  }
  
  // Update geoLocation from location data if available
  if (this.location && this.location.latitude && this.location.longitude) {
    this.geoLocation = {
      type: "Point",
      coordinates: [this.location.longitude, this.location.latitude]
    };
  } else if (this.location_latitude && this.location_longitude) {
    this.geoLocation = {
      type: "Point",
      coordinates: [this.location_longitude, this.location_latitude]
    };
    
    // Also populate location object if missing
    if (!this.location) {
      this.location = {
        latitude: this.location_latitude,
        longitude: this.location_longitude,
        address: {
          street: this.location_address_street,
          city: this.location_address_city,
          region: this.location_address_region,
          country: this.location_address_country,
          postalCode: this.location_address_postalCode
        },
        timestamp: this.location_timestamp,
        isManual: this.location_is_manual || false
      };
    }
  }
  
  // Ensure reason is set from AI if not already set
  if (!this.reason && this.aiSummary?.topDetection) {
    this.reason = this.aiSummary.topDetection;
  } else if (!this.reason && this.ai_detection_1_class) {
    this.reason = this.ai_detection_1_class;
  }
  
  // Set default noiseLevel if not provided
  if (!this.noiseLevel) {
    this.noiseLevel = "yellow";
  }
  
  next();
});

// Indexes for efficient queries
noiseReportSchema.index({ geoLocation: "2dsphere" });
noiseReportSchema.index({ status: 1 });
noiseReportSchema.index({ userId: 1 });
noiseReportSchema.index({ noiseLevel: 1 });
noiseReportSchema.index({ createdAt: -1 });
noiseReportSchema.index({ "aiSummary.topDetection": 1 });
noiseReportSchema.index({ "aiSummary.averageDecibel": 1 });
noiseReportSchema.index({ "aiSummary.estimatedDistance": 1 });
noiseReportSchema.index({ "aiSummary.reportableCount": 1 }); // Added index for reportable count
noiseReportSchema.index({ ai_detection_1_class: 1 });
noiseReportSchema.index({ ai_distance_category: 1 });
noiseReportSchema.index({ location_address_city: 1 });

// Compound indexes for common queries
noiseReportSchema.index({ userId: 1, createdAt: -1 });
noiseReportSchema.index({ status: 1, noiseLevel: 1 });
noiseReportSchema.index({ "aiSummary.topDetection": 1, createdAt: -1 });
noiseReportSchema.index({ "aiSummary.reportableCount": 1, createdAt: -1 }); // Added for filtering reportable reports

module.exports = mongoose.model("NoiseReport", noiseReportSchema);