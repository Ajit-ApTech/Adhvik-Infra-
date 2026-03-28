/**
 * Adhvik Infra Projects - Backend Server
 * Express.js + MongoDB Backend for Project Submissions & Admin Panel
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.get("/app.js", (req, res) => res.sendFile(path.join(__dirname, "app.js")));
app.get("/styles.css", (req, res) => res.sendFile(path.join(__dirname, "styles.css")));
app.use("/uploads", express.static("uploads"));

// Ensure uploads directory exists
if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads", { recursive: true });
}

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/adhvik_infra";

mongoose.connect(MONGODB_URI)
    .then(() => console.log("✅ MongoDB connected successfully"))
    .catch(err => {
        console.error("❌ MongoDB connection error:", err);
        console.log("⚠️  Running in demo mode - data will be stored in memory");
    });

// Database Connection State
const isConnected = mongoose.connection.readyState === 1;

// ============================================
// MONGOOSE SCHEMAS
// ============================================

// Project Submission Schema
const projectSchema = new mongoose.Schema({
    clientName: { type: String, required: true },
    contactNumber: { type: String, required: true },
    email: { type: String, required: true },
    projectTitle: { type: String, required: true },
    projectType: { 
        type: String, 
        required: true,
        enum: ["Industrial Plant", "Civil Structure", "Commercial", "Infrastructure", "Other"]
    },
    location: { type: String, required: true },
    startDate: { type: Date, required: true },
    currentStatus: { type: String, required: true },
    description: { type: String, required: true },
    photos: [{ type: String }],
    documents: [{ type: String }],
    completionPercentage: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    submissionDate: { type: Date, default: Date.now },
    adminNotes: { type: String, default: "" }
});

const Project = mongoose.model("Project", projectSchema);

// In-memory storage for demo mode
let memoryProjects = [
    {
        _id: "demo1",
        clientName: "Lifecare Pharmaceuticals Pvt. Ltd.",
        contactNumber: "+91 99887 76655",
        email: "contact@lifecare.com",
        projectTitle: "Hyderabad Pharma Processing Plant",
        projectType: "Industrial Plant",
        location: "Shadnagar, Hyderabad",
        startDate: new Date("2024-03-15"),
        currentStatus: "Process Piping & Erection",
        description: "State-of-the-art pharmaceutical manufacturing facility with GMP compliance.",
        photos: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80"],
        completionPercentage: 78,
        isApproved: true,
        isPublished: true,
        submissionDate: new Date()
    },
    {
        _id: "demo2",
        clientName: "Hyderabad Metro Rail Ltd.",
        contactNumber: "+91 40 2345 6789",
        email: "projects@hmrl.co.in",
        projectTitle: "Metro Rail Station Complex",
        projectType: "Infrastructure",
        location: "Madhapur, Hyderabad",
        startDate: new Date("2024-01-10"),
        currentStatus: "Interior Fit-outs",
        description: "Elevated metro station with commercial development and parking facility.",
        photos: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80"],
        completionPercentage: 65,
        isApproved: true,
        isPublished: true,
        submissionDate: new Date()
    },
    {
        _id: "demo3",
        clientName: "Deccan Steel Pvt. Ltd.",
        contactNumber: "+91 98765 43210",
        email: "info@deccansteel.com",
        projectTitle: "Steel Rolling Mill Upgrade",
        projectType: "Industrial Plant",
        location: "Jeedimetla, Hyderabad",
        startDate: new Date("2024-02-28"),
        currentStatus: "Structural Retrofitting",
        description: "Modernization of existing steel plant with new furnace installation.",
        photos: ["https://images.unsplash.com/photo-1535191042476-2e2ebb3a8572?w=800&q=80"],
        completionPercentage: 85,
        isApproved: true,
        isPublished: true,
        submissionDate: new Date()
    }
];

// Admin User Schema
const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, default: "admin" }
});

const Admin = mongoose.model("Admin", adminSchema);

// Contact Form Schema
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    service: { type: String, required: true },
    message: { type: String, required: true },
    submissionDate: { type: Date, default: Date.now },
    isRead: { type: Boolean, default: false }
});

const Contact = mongoose.model("Contact", contactSchema);

// ============================================
// FILE UPLOAD CONFIGURATION
// ============================================

let storage;

if (process.env.CLOUDINARY_URL) {
    // Cloudinary Storage (for production)
    cloudinary.config({
        cloudinary_url: process.env.CLOUDINARY_URL
    });

    storage = new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
            folder: "adhvik-infra",
            allowed_formats: ["jpg", "png", "jpeg", "webp", "pdf"],
            public_id: (req, file) => {
                const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
                return file.fieldname + "-" + uniqueSuffix;
            }
        }
    });
    console.log("☁️  Cloudinary storage configured");
} else {
    // Local Disk Storage (for development)
    storage = multer.diskStorage({
        destination: (req, file, cb) => {
            const uploadPath = path.join(__dirname, "uploads", req.params.type || "general");
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
            }
            cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
            cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
        }
    });
    console.log("📁 Local disk storage configured");
}

const fileFilter = (req, file, cb) => {
    const allowedImages = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    const allowedDocs = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    
    if (allowedImages.includes(file.mimetype) || allowedDocs.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type. Only images (JPG, PNG) and documents (PDF, DOC) are allowed."), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// ============================================
// JWT AUTHENTICATION MIDDLEWARE
// ============================================

const JWT_SECRET = process.env.JWT_SECRET || "adhvik-infra-secure-jwt-key-2025";

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    
    if (!token) {
        return res.status(401).json({ error: "Access token required" });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid or expired token" });
        req.user = user;
        next();
    });
};

// ============================================
// API ROUTES - PUBLIC
// ============================================

// Get all published projects (ongoing projects section)
app.get("/api/projects", async (req, res) => {
    try {
        const { type, limit } = req.query;
        let query = { isPublished: true };
        
        if (type && type !== "all") {
            query.projectType = type;
        }
        
        let projects;
        if (isConnected) {
            projects = await Project.find(query).sort({ submissionDate: -1 });
            if (limit) projects = projects.slice(0, parseInt(limit));
        } else {
            projects = memoryProjects.filter(p => p.isPublished && (type === "all" || !type || p.projectType === type));
            if (limit) projects = projects.slice(0, parseInt(limit));
        }
        
        res.json({ success: true, projects });
    } catch (err) {
        console.error("Error fetching projects:", err);
        res.status(500).json({ success: false, error: "Failed to fetch projects" });
    }
});

// Get single project details
app.get("/api/projects/:id", async (req, res) => {
    try {
        let project;
        if (isConnected) {
            project = await Project.findById(req.params.id);
        } else {
            project = memoryProjects.find(p => p._id === req.params.id || p.id === req.params.id);
        }
        
        if (!project) {
            return res.status(404).json({ success: false, error: "Project not found" });
        }
        
        res.json({ success: true, project });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to fetch project" });
    }
});

// Submit new project (Customer Portal)
app.post("/api/projects/submit", async (req, res) => {
    try {
        const projectData = {
            ...req.body,
            completionPercentage: req.body.completionPercentage || 0,
            isApproved: false,
            isPublished: false,
            submissionDate: new Date()
        };
        
        let savedProject;
        if (isConnected) {
            const project = new Project(projectData);
            savedProject = await project.save();
        } else {
            projectData._id = Date.now().toString();
            memoryProjects.push(projectData);
            savedProject = projectData;
        }
        
        console.log("✅ New project submission received:", projectData.projectTitle);
        
        res.status(201).json({ 
            success: true, 
            message: "Project submitted successfully! Our team will review and update within 24 hours.",
            projectId: savedProject._id || savedProject.id
        });
    } catch (err) {
        console.error("Error submitting project:", err);
        res.status(500).json({ success: false, error: "Failed to submit project" });
    }
});

// Upload project photos
app.post("/api/projects/:id/upload", upload.array("photos", 5), async (req, res) => {
    try {
        const photoUrls = req.files.map(file => `/uploads/${req.params.type || "general"}/${file.filename}`);
        
        if (isConnected) {
            await Project.findByIdAndUpdate(req.params.id, { 
                $push: { photos: { $each: photoUrls } } 
            });
        } else {
            const project = memoryProjects.find(p => p._id === req.params.id || p.id === req.params.id);
            if (project) {
                project.photos = [...(project.photos || []), ...photoUrls];
            }
        }
        
        res.json({ success: true, photos: photoUrls });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to upload photos" });
    }
});

// Submit contact form
app.post("/api/contact", async (req, res) => {
    try {
        if (isConnected) {
            const contact = new Contact(req.body);
            await contact.save();
        }
        
        console.log("✅ New contact inquiry from:", req.body.name);
        
        res.json({ 
            success: true, 
            message: "Thank you for your inquiry. We will contact you shortly!"
        });
    } catch (err) {
        console.error("Error submitting contact:", err);
        // Still return success for demo purposes
        res.json({ 
            success: true, 
            message: "Thank you for your inquiry. We will contact you shortly!"
        });
    }
});

// ============================================
// API ROUTES - ADMIN (Protected)
// ============================================

// Admin login
app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Demo admin credentials (create proper admin in production)
        const demoAdmin = {
            id: "admin001",
            username: "admin",
            password: "$2a$10$YourHashedPasswordHere", // admin123 hashed
            role: "admin"
        };
        
        // For demo purposes - in production use proper DB lookup
        if (username === "admin" && password === "admin123") {
            const token = jwt.sign(
                { id: demoAdmin.id, username: demoAdmin.username }, 
                JWT_SECRET, 
                { expiresIn: "24h" }
            );
            
            return res.json({ 
                success: true, 
                token, 
                user: { username: demoAdmin.username, role: demoAdmin.role }
            });
        }
        
        res.status(401).json({ success: false, error: "Invalid credentials" });
    } catch (err) {
        res.status(500).json({ success: false, error: "Login failed" });
    }
});

// Get all projects (admin - includes pending)
app.get("/api/admin/projects", authenticateToken, async (req, res) => {
    try {
        let projects;
        if (isConnected) {
            projects = await Project.find().sort({ submissionDate: -1 });
        } else {
            projects = memoryProjects;
        }
        
        res.json({ success: true, projects });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to fetch projects" });
    }
});

// Approve/publish project
app.patch("/api/admin/projects/:id", authenticateToken, async (req, res) => {
    try {
        const { isApproved, isPublished, completionPercentage, adminNotes } = req.body;
        
        if (isConnected) {
            await Project.findByIdAndUpdate(req.params.id, {
                isApproved,
                isPublished,
                completionPercentage,
                adminNotes,
                lastUpdated: new Date()
            });
        } else {
            const project = memoryProjects.find(p => p._id === req.params.id || p.id === req.params.id);
            if (project) {
                if (isApproved !== undefined) project.isApproved = isApproved;
                if (isPublished !== undefined) project.isPublished = isPublished;
                if (completionPercentage !== undefined) project.completionPercentage = completionPercentage;
                if (adminNotes) project.adminNotes = adminNotes;
            }
        }
        
        res.json({ success: true, message: "Project updated successfully" });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to update project" });
    }
});

// Delete project
app.delete("/api/admin/projects/:id", authenticateToken, async (req, res) => {
    try {
        if (isConnected) {
            await Project.findByIdAndDelete(req.params.id);
        } else {
            memoryProjects = memoryProjects.filter(p => p._id !== req.params.id && p.id !== req.params.id);
        }
        
        res.json({ success: true, message: "Project deleted successfully" });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to delete project" });
    }
});

// Get all contact inquiries
app.get("/api/admin/contacts", authenticateToken, async (req, res) => {
    try {
        let contacts;
        if (isConnected) {
            contacts = await Contact.find().sort({ submissionDate: -1 });
        }
        
        res.json({ success: true, contacts: contacts || [] });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to fetch contacts" });
    }
});

// Get dashboard stats
app.get("/api/admin/stats", authenticateToken, async (req, res) => {
    try {
        let stats;
        if (isConnected) {
            const totalProjects = await Project.countDocuments();
            const pendingProjects = await Project.countDocuments({ isApproved: false });
            const publishedProjects = await Project.countDocuments({ isPublished: true });
            const totalContacts = await Contact.countDocuments();
            
            stats = { totalProjects, pendingProjects, publishedProjects, totalContacts };
        } else {
            stats = {
                totalProjects: memoryProjects.length,
                pendingProjects: memoryProjects.filter(p => !p.isApproved).length,
                publishedProjects: memoryProjects.filter(p => p.isPublished).length,
                totalContacts: 0
            };
        }
        
        res.json({ success: true, stats });
    } catch (err) {
        res.status(500).json({ success: false, error: "Failed to fetch stats" });
    }
});

// ============================================
// SERVE FRONTEND
// ============================================

// Admin Panel Route
app.use("/admin", express.static(path.join(__dirname, "admin")));
app.get("/admin", (req, res) => {
    res.redirect("/admin/dashboard.html");
});

// Main website
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Catch-all - serve index for client-side routing
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
    console.error("Server error:", err);
    res.status(500).json({ success: false, error: err.message || "Internal server error" });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log("=================================");
    console.log("🚀 Adhvik Infra Projects Server");
    console.log("=================================");
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`🔐 Admin Panel: http://localhost:${PORT}/admin`);
    console.log(`👤 Admin Login: admin / admin123`);
    console.log("=================================");
});

module.exports = app;
