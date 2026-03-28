/**
 * ADHVIK INFRA PROJECTS - COMPLETE APPLICATION
 * Main JavaScript File for Interactions, Animations, and API Calls
 */

console.log("App.js v2 loaded! Preloader logic executing...");

// ============================================
// DOM ELEMENTS
// ============================================
const navbar = document.getElementById("navbar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const mobileMenuCloseBtn = document.getElementById("mobileMenuCloseBtn");
const projectFilterContainer = document.getElementById("projectFilterContainer");
const projectsGrid = document.getElementById("projectsGrid");
const projectSubmissionForm = document.getElementById("projectSubmissionForm");
const submissionMessage = document.getElementById("submissionMessage");
const portfolioGrid = document.getElementById("portfolioGrid");
const scrollTopBtn = document.getElementById("scrollTopBtn");

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================
const API_BASE = window.location.port === "3005" ? "" : "http://localhost:3005";

// ============================================
// NAVIGATION & SCROLL EFFECTS
// ============================================

// Sticky Navbar
let lastScroll = 0;
window.addEventListener("scroll", () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.classList.add("py-2", "bg-primary/95", "backdrop-blur-md");
        navbar.classList.remove("py-4", "bg-transparent");
        scrollTopBtn?.classList.remove("opacity-0", "translate-y-10");
        scrollTopBtn?.classList.add("opacity-100", "translate-y-0");
    } else {
        navbar.classList.add("py-4", "bg-transparent");
        navbar.classList.remove("py-2", "bg-primary/95", "backdrop-blur-md");
        scrollTopBtn?.classList.add("opacity-0", "translate-y-10");
        scrollTopBtn?.classList.remove("opacity-100", "translate-y-0");
    }
    
    lastScroll = currentScroll;
});

// Mobile Menu Toggle
mobileMenuBtn?.addEventListener("click", () => {
    mobileMenu.classList.remove("translate-x-full");
    document.body.style.overflow = "hidden";
});

mobileMenuCloseBtn?.addEventListener("click", () => {
    mobileMenu.classList.add("translate-x-full");
    document.body.style.overflow = "";
});

// Close mobile menu on link click
mobileMenu?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        mobileMenu.classList.add("translate-x-full");
        document.body.style.overflow = "";
    });
});

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
        }
    });
});

// ============================================
// SCROLL REVEAL ANIMATIONS
// ============================================

const revealElements = document.querySelectorAll(".reveal");

const revealOnScroll = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add("visible");
            }, index * 100);
            revealOnScroll.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
});

revealElements.forEach(el => revealOnScroll.observe(el));

// Animate-on-scroll elements (section headers, cards, etc.)
const animateElements = document.querySelectorAll(".animate-on-scroll");

const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            animateOnScroll.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: "0px 0px -30px 0px"
});

animateElements.forEach(el => animateOnScroll.observe(el));

// ============================================
// ONGOING PROJECTS DATA & MANAGEMENT
// ============================================

const ongoingProjects = [
    {
        id: 1,
        name: "Hyderabad Pharma Processing Plant",
        location: "Shadnagar, Hyderabad",
        type: "Industrial Plant",
        startDate: "2024-03-15",
        completion: 78,
        client: "Lifecare Pharmaceuticals Pvt. Ltd.",
        thumbnail: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80",
        description: "State-of-the-art pharmaceutical manufacturing facility with GMP compliance."
    },
    {
        id: 2,
        name: "Metro Rail Station Complex",
        location: "Madhapur, Hyderabad",
        type: "Infrastructure",
        startDate: "2024-01-10",
        completion: 65,
        client: "Hyderabad Metro Rail Ltd.",
        thumbnail: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80",
        description: "Elevated metro station with commercial development and parking facility."
    },
    {
        id: 3,
        name: "Cyber Towers Extension",
        location: "Hitech City, Hyderabad",
        type: "Commercial",
        startDate: "2024-06-01",
        completion: 45,
        client: "Cyberabad Development Authority",
        thumbnail: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80",
        description: "Modern office complex with sustainable design and smart building features."
    },
    {
        id: 4,
        name: "Warangal Highway Expansion",
        location: "Warangal Highway, TS",
        type: "Infrastructure",
        startDate: "2023-11-20",
        completion: 92,
        client: "National Highways Authority",
        thumbnail: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80",
        description: "16-lane highway expansion with flyovers and underpasses."
    },
    {
        id: 5,
        name: "Green Residences Township",
        location: "Gachibowli, Hyderabad",
        type: "Residential",
        startDate: "2024-04-10",
        completion: 32,
        client: "Sri Sai Developers",
        thumbnail: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80",
        description: "Premium residential township with 500+ units and amenities."
    },
    {
        id: 6,
        name: "Steel Rolling Mill Upgrade",
        location: "Jeedimetla, Hyderabad",
        type: "Industrial Plant",
        startDate: "2024-02-28",
        completion: 85,
        client: "Deccan Steel Pvt. Ltd.",
       thumbnail: "https://images.unsplash.com/photo-1535191042476-2e2ebb3a8572?w=400&q=80",
        description: "Modernization of existing steel plant with new furnace installation."
    }
];

let currentFilter = "All";

// Render Projects Grid
async function renderProjects(filter = "All") {
    if (!projectsGrid) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/projects?type=${filter.toLowerCase()}`);
        const data = await response.json();
        const projects = data.success ? data.projects : ongoingProjects;

        if (projects.length === 0) {
            projectsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <p class="text-secondary italic">No projects found in this category.</p>
                </div>
            `;
            return;
        }

        projectsGrid.innerHTML = projects.map(project => {
            const daysSince = Math.floor((new Date() - new Date(project.startDate)) / (1000 * 60 * 60 * 24));
            
            return `
            <div class="group bg-white rounded-xl overflow-hidden shadow-lg transform transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl animate-on-scroll">
                <div class="relative h-48 overflow-hidden">
                    <img src="${(project.photos && project.photos[0]) || project.thumbnail}" alt="${project.projectTitle || project.name}" 
                        class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute top-4 left-4">
                        <span class="px-3 py-1 bg-accent text-dark text-xs font-semibold rounded-full">${project.projectType || project.type}</span>
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="text-xl font-bold text-primary mb-2 group-hover:text-accent transition-colors">${project.projectTitle || project.name}</h3>
                    <div class="flex items-center text-secondary text-sm mb-3">
                        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        ${project.location}
                    </div>
                    <p class="text-secondary text-sm mb-4 line-clamp-2">${project.description}</p>
                    <div class="mb-4">
                        <div class="flex justify-between text-sm mb-2">
                            <span class="text-secondary">Progress</span>
                            <span class="text-primary font-semibold">${project.completionPercentage || project.completion}%</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-accent h-2 rounded-full transition-all duration-1000" style="width: ${project.completionPercentage || project.completion}%"></div>
                        </div>
                    </div>
                    <div class="flex justify-between items-center text-sm border-t pt-4">
                        <div>
                            <span class="text-secondary">Client</span>
                            <p class="text-primary font-medium">${project.clientName || project.client}</p>
                        </div>
                        <div class="text-right">
                            <span class="text-secondary">Duration</span>
                            <p class="text-primary font-medium">${Math.max(1, Math.floor(daysSince/30))} months</p>
                        </div>
                    </div>
                </div>
            </div>
            `;
        }).join("");
        
        // Observe new elements
        document.querySelectorAll("#projectsGrid .animate-on-scroll").forEach(el => animateOnScroll.observe(el));

    } catch (error) {
        console.error("Error drawing projects:", error);
    }
}

// Filter Button Click Handler
projectFilterContainer?.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
        // Update active state
        projectFilterContainer.querySelectorAll("button").forEach(b => {
            b.classList.remove("bg-accent", "text-dark", "active");
            b.classList.add("text-secondary");
        });
        btn.classList.add("bg-accent", "text-dark", "active");
        btn.classList.remove("text-secondary");
        
        // Filter and render
        currentFilter = btn.dataset.filter;
        renderProjects(currentFilter);
    });
});

// Initial render
renderProjects();

// ============================================
// PROJECT SUBMISSION FORM
// ============================================

projectSubmissionForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const formData = new FormData(projectSubmissionForm);
    const submitBtn = projectSubmissionForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <svg class="animate-spin h-5 w-5 mr-2 inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Submitting...
    `;
    
    try {
        const response = await fetch(`${API_BASE}/api/projects/submit`, {
            method: "POST",
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Show success message
            submissionMessage.classList.remove("hidden");
            projectSubmissionForm.reset();
        } else {
            alert(data.error || "Submission failed");
        }
        
        // Reset button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        
        // Hide message after 5 seconds
        setTimeout(() => {
            submissionMessage.classList.add("hidden");
        }, 5000);
        
    } catch (error) {
        console.error("Submission error:", error);
        alert("An error occurred. Please try again.");
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
});

// Image preview for file upload
const projectPhotosInput = document.getElementById("projectPhotos");
projectPhotosInput?.addEventListener("change", (e) => {
    const files = e.target.files;
    if (files.length > 5) {
        alert("Maximum 5 images allowed");
        e.target.value = "";
    }
});

// ============================================
// PORTFOLIO SECTION
// ============================================

const portfolioProjects = [
    { id: 1, name: "Vijayawada Thermal Plant", location: "Vijayawada, AP", year: "2023", type: "Industrial" , image: "https://images.unsplash.com/photo-1499364615650-ec3f2c6b26ee?w=800&q=80" },
    { id: 2, name: "Bengaluru Metro Station", location: "Bengaluru, KA", year: "2023", type: "Infrastructure", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80" },
    { id: 3, name: "Chennai Port Warehouses", location: "Chennai, TN", year: "2022", type: "Commercial", image: "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=800&q=80" },
    { id: 4, name: "Visakhapatnam Refinery", location: "Visakhapatnam, AP", year: "2023", type: "Industrial", image: "https://images.unsplash.com/photo-1535191042476-2e2ebb3a8572?w=800&q=80" },
    { id: 5, name: "Cyberabad Flyover", location: "Hyderabad, TS", year: "2022", type: "Infrastructure", image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80" },
    { id: 6, name: "Green Valley Residences", location: "Gachibowli, Hyderabad", year: "2023", type: "Residential", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80" },
    { id: 7, name: "Textile Processing Unit", location: "Karimnagar, TS", year: "2022", type: "Industrial", image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80" },
    { id: 8, name: "Express Highway Bridge", location: "Medak, TS", year: "2023", type: "Infrastructure", image: "https://images.unsplash.com/photo-1513828583688-c52646db42da?w=800&q=80" }
];

function renderPortfolio(filter = "All") {
    if (!portfolioGrid) return;
    
    const filtered = filter === "All" 
        ? portfolioProjects 
        : portfolioProjects.filter(p => {
            if (filter === "Plants") return p.type === "Industrial";
            if (filter === "Civil") return p.type === "Infrastructure";
            return p.type === filter || 
                   (filter === "Commercial" && p.type === "Commercial") ||
                   (filter === "Infrastructure" && p.type === "Infrastructure");
        });
    
    portfolioGrid.innerHTML = filtered.map(project => `
        <div class="group relative overflow-hidden rounded-lg shadow-lg cursor-pointer reveal" onclick="openProjectModal(${project.id})">
            <img src="${project.image}" alt="${project.name}" class="w-full h-64 md:h-80 object-cover transform group-hover:scale-110 transition-transform duration-500">
            <div class="absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <span class="text-accent text-sm font-semibold mb-2">${project.type}</span>
                <h3 class="text-white text-xl font-bold mb-1">${project.name}</h3>
                <p class="text-white/80 text-sm">${project.location} • ${project.year}</p>
                <button class="mt-4 bg-accent text-dark px-6 py-2 rounded-lg font-semibold transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    View Details
                </button>
            </div>
        </div>
    `).join("");
    
    // Re-initialize reveal
    document.querySelectorAll("#portfolioGrid .reveal").forEach(el => {
        revealOnScroll.observe(el);
    });
}

// Portfolio Filter
window.filterPortfolio = function(filter) {
    document.querySelectorAll("#portfolio button").forEach(btn => {
        btn.classList.remove("bg-accent", "text-dark");
        btn.classList.add("text-secondary");
    });
    event.target.classList.add("bg-accent", "text-dark");
    event.target.classList.remove("text-secondary");
    renderPortfolio(filter);
};

// Project Modal
window.openProjectModal = function(projectId) {
    const project = portfolioProjects.find(p => p.id === projectId) || ongoingProjects.find(p => p.id === projectId);
    if (!project) return;
    
    const modal = document.createElement("div");
    modal.className = "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark/90 backdrop-blur-sm";
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-300">
            <div class="relative">
                <img src="${project.image || project.thumbnail}" class="w-full h-64 md:h-80 object-cover">
                <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 bg-white/90 p-2 rounded-full hover:bg-white transition-colors">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <div class="p-8">
                <div class="flex flex-wrap gap-2 mb-4">
                    <span class="px-4 py-1 bg-accent/20 text-dark rounded-full text-sm font-semibold">${project.type}</span>
                    <span class="px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">${project.year || "Ongoing"}</span>
                </div>
                <h2 class="text-3xl font-bold text-primary mb-2">${project.name}</h2>
                <p class="text-secondary mb-6 flex items-center">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    ${project.location}
                </p>
                <p class="text-secondary leading-relaxed mb-6">${project.description || "This prestigious project showcases our commitment to quality, safety, and timely delivery. Our expert team executed the work with precision and attention to detail."}</p>
                <div class="grid grid-cols-3 gap-4 mb-6">
                    <div class="bg-background p-4 rounded-lg text-center">
                        <p class="text-2xl font-bold text-accent">6mo</p>
                        <p class="text-sm text-secondary">Duration</p>
                    </div>
                    <div class="bg-background p-4 rounded-lg text-center">
                        <p class="text-2xl font-bold text-accent">50+</p>
                        <p class="text-sm text-secondary">Workers</p>
                    </div>
                    <div class="bg-background p-4 rounded-lg text-center">
                        <p class="text-2xl font-bold text-accent">100%</p>
                        <p class="text-sm text-secondary">Quality</p>
                    </div>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-light transition-colors">
                    Close
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.body.style.overflow = "hidden";
    
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.remove();
            document.body.style.overflow = "";
        }
    });
};

// Initial portfolio render
renderPortfolio();

// ============================================
// CONTACT FORM
// ============================================

const contactForm = document.getElementById("contactForm");
contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE}/api/contact`, { 
            method: "POST", 
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(formData)) 
        });
        const data = await response.json();
        
        if (data.success) {
            alert("Thank you for your enquiry! Our team will contact you shortly.");
            contactForm.reset();
        } else {
            alert(data.error || "Failed to send message");
        }
    } catch (error) {
        console.error("Contact form error:", error);
        alert("An error occurred. Please try again or contact us directly.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <span>Send Enquiry</span>
            <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
        `;
    }
});

// ============================================
// TESTIMONIAL SLIDER
// ============================================

let currentTestimonial = 0;
const testimonials = document.querySelectorAll("#testimonials > div");

function showTestimonial(index) {
    testimonials.forEach((t, i) => {
        t.style.display = i === index ? "block" : "none";
    });
}

window.changeTestimonial = function(direction) {
    currentTestimonial += direction;
    if (currentTestimonial < 0) currentTestimonial = testimonials.length - 1;
    if (currentTestimonial >= testimonials.length) currentTestimonial = 0;
    showTestimonial(currentTestimonial);
};

// Initialize testimonials
if (testimonials.length > 0) {
    showTestimonial(0);
}

// ============================================
// SCROLL TO TOP
// ============================================

scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ============================================
// HERO VIDEO BACKGROUND FALLBACK
// ============================================

const heroVideo = document.querySelector("video");
heroVideo?.addEventListener("error", () => {
    // If video fails, show fallback image
    heroVideo.style.display = "none";
    const fallbackImage = document.createElement("div");
    fallbackImage.className = "absolute inset-0 bg-cover bg-center bg-fixed";
    fallbackImage.style.backgroundImage = "url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80')";
    heroVideo.parentElement.appendChild(fallbackImage);
});

// ============================================
// LOADING SCREEN
// ============================================

function hideLoader() {
    const loader = document.getElementById("loader");
    if (loader && loader.style.display !== "none") {
        loader.style.opacity = "0";
        setTimeout(() => {
            loader.style.display = "none";
        }, 500);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hideLoader);
} else {
    hideLoader();
}

// ============================================
// STATS COUNTER ANIMATION
// ============================================

const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.5
};

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = parseInt(counter.getAttribute("data-target"));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    counter.textContent = Math.floor(current) + "+";
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target + "+";
                }
            };
            
            updateCounter();
            statsObserver.unobserve(counter);
        }
    });
}, observerOptions);

document.querySelectorAll("[data-target]").forEach(counter => {
    statsObserver.observe(counter);
});

// ============================================
// LOGO CAROUSEL CLONE (for infinite scroll)
// ============================================

const logoTrack = document.getElementById("logoTrack");
if (logoTrack) {
    const logos = logoTrack.innerHTML;
    logoTrack.innerHTML = logos + logos; // Clone for seamless loop
}

// ============================================
// CONSOLE LOG
// ============================================

console.log("%c⚡ Designed & Developed by AjTech ⚡", 
    "color: #F0A500; font-size: 16px; font-weight: bold;");
console.log("%cAdhvik Infra Projects - Premium Infrastructure Solutions", 
    "color: #1A2E44; font-size: 12px;");

// ============================================
// PERFORMANCE: LAZY LOAD IMAGES
// ============================================

if ("IntersectionObserver" in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute("data-src");
                    imageObserver.unobserve(img);
                }
            }
        });
    });
    
    document.querySelectorAll("img[data-src]").forEach(img => {
        imageObserver.observe(img);
    });
}
