/**
 * Shiksha Sahayata - Core Frontend Application Engine
 * Pure Vanilla JS supporting VS Code Local Preview (Live Server)
 * easily customizable to connect to a Java Spring Boot & MySQL REST API!
 */

// ============================================================================
// 🔌 INTEGRATION SWITCH (CONNECTING TO YOUR JAVA & MYSQL BACKEND)
// ============================================================================
const USE_MOCK_DATA = true; // Set to FALSE when your local Spring Boot App is running!
const BACKEND_BASE_URL = "http://localhost:8080"; // Your Spring Boot server port

const ApiEngine = {
    async fetchStudents() {
        if (USE_MOCK_DATA) {
            return State.students;
        }
        try {
            const res = await fetch(`${BACKEND_BASE_URL}/api/students`);
            return await res.json();
        } catch (err) {
            console.error("Backend offline. Falling back to simulated local records.", err);
            return State.students;
        }
    },

    async submitSponsorshipRequest(studentId, sponsorId) {
        if (USE_MOCK_DATA) {
            const newReq = {
                id: Date.now(),
                studentId: studentId,
                sponsorId: sponsorId,
                requestDate: new Date().toISOString().split('T')[0],
                status: "Pending"
            };
            State.requests.push(newReq);
            saveToLocalStorage();
            return { success: true, request: newReq };
        }
        try {
            const res = await fetch(`${BACKEND_BASE_URL}/api/sponsorship-requests`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ studentId, sponsorId })
            });
            return await res.json();
        } catch (err) {
            console.error("API error", err);
            return { success: false, error: err.message };
        }
    },

    async registerUser(userData, role) {
        if (USE_MOCK_DATA) {
            const newUser = {
                id: Date.now(),
                createdDate: new Date().toISOString(),
                ...userData
            };
            if (role === 'student') {
                newUser.status = "Verified";
                State.students.push(newUser);
            } else {
                newUser.studentId = null;
                State.sponsors.push(newUser);
            }
            saveToLocalStorage();
            return { success: true, user: newUser };
        }
        try {
            const endpoint = role === 'student' ? '/api/students/register' : '/api/sponsors/register';
            const res = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData)
            });
            return await res.json();
        } catch (err) {
            console.error("API registration error", err);
            return { success: false, error: err.message };
        }
    }
};

// ============================================================================
// 💾 LOCAL DATABASE & APPLICATION STATE
// ============================================================================
const DEFAULT_STUDENTS = [
    {
        id: 101,
        fullName: "Rahul Kumar Sharma",
        age: 15,
        gender: "Male",
        className: "Grade 10",
        schoolName: "Zilla Parishad High School",
        phone: "9123456789",
        email: "rahul@test.com",
        address: "Kothrud Depo, Lane 4",
        city: "Pune",
        status: "Verified",
        createdDate: "2026-01-10T10:00:00.000Z"
    },
    {
        id: 102,
        fullName: "Ananya Sanjay Patil",
        age: 16,
        gender: "Female",
        className: "Grade 11",
        schoolName: "Balika Vidyalaya Girls High School",
        phone: "9876543211",
        email: "ananya@test.com",
        address: "Dharavi slum sector 3",
        city: "Mumbai",
        status: "Verified",
        createdDate: "2026-02-15T12:30:00.000Z"
    },
    {
        id: 103,
        fullName: "Sumit Dashrath Gadkari",
        age: 17,
        gender: "Male",
        className: "Grade 12",
        schoolName: "Saraswati Boy's Junior College",
        phone: "9000123456",
        email: "sumit@test.com",
        address: "Bajaj Nagar, Wardha Road",
        city: "Nagpur",
        status: "Sponsored",
        createdDate: "2026-03-20T08:15:00.000Z"
    },
    {
        id: 104,
        fullName: "Pooja Santosh Deshmukh",
        age: 14,
        gender: "Female",
        className: "Grade 10",
        schoolName: "Abhinav Education Society",
        phone: "8888777766",
        email: "pooja@test.com",
        address: "Sinhagad Road, Anandnagar",
        city: "Pune",
        status: "Verified",
        createdDate: "2026-04-01T14:20:00.000Z"
    }
];

const DEFAULT_SPONSORS = [
    {
        id: 201,
        fullName: "Swanand Kholapure",
        profession: "Senior Software Architect",
        phone: "9422334455",
        email: "swanandikholapure16@gmail.com",
        city: "Pune",
        studentId: 103, // Sponsoring Sumit Gadkari
        createdDate: "2026-01-05T09:00:00.000Z"
    }
];

const DEFAULT_REQUESTS = [
    {
        id: 301,
        studentId: 103,
        sponsorId: 201,
        requestDate: "2026-03-22",
        status: "Approved"
    }
];

let State = {
    students: [],
    sponsors: [],
    requests: [],
    currentUser: null, // Holds currently logged in object
    currentRole: null, // 'student' or 'sponsor'
    activeTab: 'home',
    authModalRole: 'sponsor',
    authModalTab: 'login',
    studentEditMode: false,
    sponsorEditMode: false
};

// Initialize State from LocalStorage or Defaults
function initLocalDatabase() {
    if (!localStorage.getItem("shiksha_students")) {
        localStorage.setItem("shiksha_students", JSON.stringify(DEFAULT_STUDENTS));
    }
    if (!localStorage.getItem("shiksha_sponsors")) {
        localStorage.setItem("shiksha_sponsors", JSON.stringify(DEFAULT_SPONSORS));
    }
    if (!localStorage.getItem("shiksha_requests")) {
        localStorage.setItem("shiksha_requests", JSON.stringify(DEFAULT_REQUESTS));
    }

    State.students = JSON.parse(localStorage.getItem("shiksha_students"));
    State.sponsors = JSON.parse(localStorage.getItem("shiksha_sponsors"));
    State.requests = JSON.parse(localStorage.getItem("shiksha_requests"));

    // Recover session if logged in
    const cachedUser = localStorage.getItem("shiksha_curr_user");
    const cachedRole = localStorage.getItem("shiksha_curr_role");
    if (cachedUser && cachedRole) {
        State.currentUser = JSON.parse(cachedUser);
        State.currentRole = cachedRole;
        updateNavControls();
    }
}

function saveToLocalStorage() {
    localStorage.setItem("shiksha_students", JSON.stringify(State.students));
    localStorage.setItem("shiksha_sponsors", JSON.stringify(State.sponsors));
    localStorage.setItem("shiksha_requests", JSON.stringify(State.requests));
    if (State.currentUser) {
        localStorage.setItem("shiksha_curr_user", JSON.stringify(State.currentUser));
        localStorage.setItem("shiksha_curr_role", State.currentRole);
    } else {
        localStorage.removeItem("shiksha_curr_user");
        localStorage.removeItem("shiksha_curr_role");
    }
}

// ============================================================================
// 📱 SINGLE PAGE ROUTING & NAVIGATION
// ============================================================================
function navigateTo(viewId) {
    // Hide all view-sections
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
        targetSection.classList.add('active');
        State.activeTab = viewId;
    }

    // Update active nav links styles (Desktop)
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.className = "nav-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-brand-600 hover:bg-slate-50 transition";
    });
    const activeNavBtn = document.getElementById(`nav-${viewId}`);
    if (activeNavBtn) {
        activeNavBtn.className = "nav-btn px-4 py-2 rounded-xl text-xs font-bold text-brand-600 bg-brand-50/50";
    }

    // Handle view specific triggers
    if (viewId === 'directory') {
        renderDirectory();
    } else if (viewId === 'student-dashboard') {
        renderStudentDashboard();
    } else if (viewId === 'sponsor-dashboard') {
        renderSponsorDashboard();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
    const menu = document.getElementById("mobile-menu");
    const openIcon = document.getElementById("menu-icon-open");
    const closeIcon = document.getElementById("menu-icon-close");

    if (menu.classList.contains("hidden")) {
        menu.classList.remove("hidden");
        openIcon.classList.add("hidden");
        closeIcon.classList.remove("hidden");
    } else {
        menu.classList.add("hidden");
        openIcon.classList.remove("hidden");
        closeIcon.classList.add("hidden");
    }
}

function goToMyDashboard() {
    if (State.currentRole === 'student') {
        navigateTo('student-dashboard');
    } else if (State.currentRole === 'sponsor') {
        navigateTo('sponsor-dashboard');
    }
}

// ============================================================================
// 🔒 AUTHENTICATION LOGIC (MODAL + FORMS)
// ============================================================================
function openAuthModal(role) {
    State.authModalRole = role;
    const modal = document.getElementById("auth-modal");
    const badge = document.getElementById("modal-role-badge");
    const sponsorFields = document.getElementById("register-sponsor-fields");
    const studentFields = document.getElementById("register-student-fields");

    modal.classList.remove("hidden");
    badge.innerText = `${role.toUpperCase()} GATEWAY`;

    if (role === 'sponsor') {
        badge.className = "inline-block bg-orange-50 text-orange-600 border border-orange-100 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-3";
        sponsorFields.classList.remove("hidden");
        studentFields.classList.add("hidden");
    } else {
        badge.className = "inline-block bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-3";
        sponsorFields.classList.add("hidden");
        studentFields.classList.remove("hidden");
    }

    setAuthTab('login');
}

function closeAuthModal() {
    document.getElementById("auth-modal").classList.add("hidden");
}

function setAuthTab(tabId) {
    State.authModalTab = tabId;
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const formLogin = document.getElementById("form-login");
    const formRegister = document.getElementById("form-register");

    if (tabId === 'login') {
        tabLogin.className = "flex-1 text-center pb-3 font-display font-bold text-sm text-brand-600 border-b-2 border-brand-500";
        tabRegister.className = "flex-1 text-center pb-3 font-display font-bold text-sm text-slate-400 hover:text-slate-600 border-b-2 border-transparent";
        formLogin.classList.remove("hidden");
        formRegister.classList.add("hidden");
    } else {
        tabRegister.className = "flex-1 text-center pb-3 font-display font-bold text-sm text-brand-600 border-b-2 border-brand-500";
        tabLogin.className = "flex-1 text-center pb-3 font-display font-bold text-sm text-slate-400 hover:text-slate-600 border-b-2 border-transparent";
        formRegister.classList.remove("hidden");
        formLogin.classList.add("hidden");
    }
}

async function handleLoginSubmit(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    let matchedUser = null;
    if (State.authModalRole === 'student') {
        matchedUser = State.students.find(s => s.email.toLowerCase() === email);
    } else {
        matchedUser = State.sponsors.find(s => s.email.toLowerCase() === email);
    }

    if (matchedUser) {
        State.currentUser = matchedUser;
        State.currentRole = State.authModalRole;
        saveToLocalStorage();
        updateNavControls();
        closeAuthModal();
        goToMyDashboard();
        
        // Reset inputs
        document.getElementById("login-email").value = "";
        document.getElementById("login-password").value = "";
    } else {
        alert("Authentication failed. No matching verified record found for: " + email);
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim().toLowerCase();
    const phone = document.getElementById("register-phone").value.trim();
    const city = document.getElementById("register-city").value.trim();
    const password = document.getElementById("register-password").value;

    const role = State.authModalRole;
    let payload = {
        fullName: name,
        email: email,
        phone: phone,
        city: city
    };

    if (role === 'sponsor') {
        payload.profession = document.getElementById("register-profession").value.trim() || "Independent Contributor";
    } else {
        payload.gender = document.getElementById("register-gender").value;
        payload.age = parseInt(document.getElementById("register-age").value) || 15;
        payload.schoolName = document.getElementById("register-school").value.trim() || "Municipal High School";
        payload.className = document.getElementById("register-class").value.trim() || "Grade 10";
        payload.address = document.getElementById("register-address").value.trim() || "Kalyaninagar slum area";
    }

    const res = await ApiEngine.registerUser(payload, role);
    if (res.success) {
        State.currentUser = res.user;
        State.currentRole = role;
        saveToLocalStorage();
        updateNavControls();
        closeAuthModal();
        goToMyDashboard();

        // Clear Form Fields
        document.getElementById("form-register").reset();
    } else {
        alert("Registration failed: " + res.error);
    }
}

function handleLogout() {
    State.currentUser = null;
    State.currentRole = null;
    saveToLocalStorage();
    updateNavControls();
    navigateTo('home');
}

function updateNavControls() {
    const guestNav = document.getElementById("guest-nav-controls");
    const userNav = document.getElementById("user-nav-controls");
    const mobileGuest = document.getElementById("mobile-guest-controls");
    const mobileUser = document.getElementById("mobile-user-controls");
    const navUserName = document.getElementById("nav-user-name");

    if (State.currentUser) {
        guestNav.classList.add("hidden");
        userNav.classList.remove("hidden");
        mobileGuest.classList.add("hidden");
        mobileUser.classList.remove("hidden");
        
        navUserName.innerText = State.currentUser.fullName.split(' ')[0];
    } else {
        guestNav.classList.remove("hidden");
        userNav.classList.add("hidden");
        mobileGuest.classList.remove("hidden");
        mobileUser.classList.add("hidden");
    }
}

// ============================================================================
// 👥 STUDENT DIRECTORY RENDERER & SPONSORSHIPS
// ============================================================================
async function renderDirectory() {
    const container = document.getElementById("directory-container");
    const emptyMsg = document.getElementById("directory-empty");
    container.innerHTML = "";

    const students = await ApiEngine.fetchStudents();
    const searchVal = document.getElementById("filter-search").value.toLowerCase();
    const cityVal = document.getElementById("filter-city").value;
    const classVal = document.getElementById("filter-class").value;
    const statusVal = document.getElementById("filter-status").value;

    const filtered = students.filter(s => {
        const matchesSearch = s.fullName.toLowerCase().includes(searchVal);
        const matchesCity = cityVal === "ALL" || s.city === cityVal;
        const matchesClass = classVal === "ALL" || s.className === classVal;
        const matchesStatus = statusVal === "ALL" || s.status === statusVal;
        return matchesSearch && matchesCity && matchesClass && matchesStatus;
    });

    if (filtered.length === 0) {
        emptyMsg.classList.remove("hidden");
        return;
    }
    emptyMsg.classList.add("hidden");

    filtered.forEach(student => {
        const card = document.createElement("div");
        card.className = "bg-white border border-slate-100 rounded-3xl p-6 shadow-xs hover:shadow-lg transition relative overflow-hidden flex flex-col justify-between";
        
        const isSponsored = student.status === 'Sponsored';
        const badgeColor = isSponsored ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-600";
        
        // Disable adopt button if current user is not logged in as a sponsor, or if already sponsored
        let buttonHtml = '';
        if (isSponsored) {
            buttonHtml = `<button disabled class="w-full bg-slate-100 text-slate-400 font-bold text-xs py-2.5 rounded-xl cursor-not-allowed">Fully Sponsored</button>`;
        } else if (State.currentRole === 'sponsor') {
            buttonHtml = `<button onclick="submitAdoptRequest(${student.id})" class="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer transition">Adopt & Fund Child</button>`;
        } else {
            buttonHtml = `<button onclick="openAuthModal('sponsor')" class="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs py-2.5 rounded-xl cursor-pointer transition">Login to Adopt</button>`;
        }

        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-4">
                    <span class="text-[10px] font-extrabold ${badgeColor} uppercase tracking-wider px-2 py-0.5 rounded">
                        ● ${student.status}
                    </span>
                    <span class="text-xs font-mono text-slate-400 font-bold">#STU-${student.id}</span>
                </div>
                <h3 class="font-display font-bold text-slate-900 text-base leading-snug">${student.fullName}</h3>
                <p class="text-xs text-slate-400 mt-1">${student.schoolName}</p>
                
                <div class="grid grid-cols-2 gap-2 my-4 text-[11px] text-slate-500 bg-slate-50/80 p-3 rounded-2xl">
                    <div>City: <strong class="text-slate-800">${student.city}</strong></div>
                    <div>Class: <strong class="text-slate-800">${student.className}</strong></div>
                    <div>Age: <strong class="text-slate-800">${student.age} Yrs</strong></div>
                    <div>Gender: <strong class="text-slate-800">${student.gender}</strong></div>
                </div>
            </div>
            <div class="space-y-3 mt-2">
                <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-400">Req. Tuition</span>
                    <span class="font-extrabold text-slate-800 font-display">₹12,000 / Year</span>
                </div>
                ${buttonHtml}
            </div>
        `;
        container.appendChild(card);
    });

    lucide.createIcons();
}

function applyFilters() {
    renderDirectory();
}

async function submitAdoptRequest(studentId) {
    if (!State.currentUser || State.currentRole !== 'sponsor') {
        openAuthModal('sponsor');
        return;
    }

    const res = await ApiEngine.submitSponsorshipRequest(studentId, State.currentUser.id);
    if (res.success) {
        // Find student and update status locally
        const targetStudent = State.students.find(s => s.id === studentId);
        if (targetStudent) {
            targetStudent.status = "Sponsored";
        }
        // Update current logged-in sponsor record
        const targetSponsor = State.sponsors.find(sp => sp.id === State.currentUser.id);
        if (targetSponsor) {
            targetSponsor.studentId = studentId;
            State.currentUser = targetSponsor;
        }

        saveToLocalStorage();
        alert("Sponsorship application submitted successfully! NGO will verify and initiate direct institution funding.");
        navigateTo('sponsor-dashboard');
    } else {
        alert("Error sending request: " + res.error);
    }
}

// ============================================================================
// 📈 STUDENT DASHBOARD RENDERER
// ============================================================================
function renderStudentDashboard() {
    if (!State.currentUser || State.currentRole !== 'student') {
        navigateTo('home');
        return;
    }
    const student = State.currentUser;

    // Set Welcome Header
    document.getElementById("student-welcome-title").innerText = `Welcome back, ${student.fullName}`;

    // Fill profile detail fields
    document.getElementById("sp-name").innerText = student.fullName;
    document.getElementById("sp-email").innerText = student.email;
    document.getElementById("sp-gender").innerText = student.gender;
    document.getElementById("sp-age").innerText = student.age;
    document.getElementById("sp-school").innerText = student.schoolName;
    document.getElementById("sp-class").innerText = student.className;
    document.getElementById("sp-phone").innerText = student.phone;
    document.getElementById("sp-address").innerText = `${student.address}, ${student.city}`;
    
    const statusSpan = document.getElementById("sp-status");
    statusSpan.innerText = student.status;
    if (student.status === 'Sponsored') {
        statusSpan.className = "font-bold text-emerald-600";
        document.getElementById("student-sponsorship-header").innerText = "Academic Sponsorship Active!";
        document.getElementById("student-sponsorship-desc").innerText = "Congratulations! An authorized NGO Sponsor has agreed to sponsor your current schooling fee requirements directly.";
        document.getElementById("student-funding-badge").innerText = "● Fully Funded";
        document.getElementById("student-funding-badge").className = "text-[10px] text-emerald-300 font-extrabold mt-1";
    } else {
        statusSpan.className = "font-bold text-orange-600";
        document.getElementById("student-sponsorship-header").innerText = "Urgent Sponsorship Needed";
        document.getElementById("student-sponsorship-desc").innerText = "Your profile is active. Our network volunteers are promoting your details to verified national corporate sponsors.";
        document.getElementById("student-funding-badge").innerText = "● Seeking Sponsor";
        document.getElementById("student-funding-badge").className = "text-[10px] text-orange-300 font-extrabold mt-1";
    }
}

function toggleStudentEdit() {
    State.studentEditMode = !State.studentEditMode;
    const viewDiv = document.getElementById("student-profile-view");
    const formDiv = document.getElementById("student-profile-form");
    const editBtn = document.getElementById("student-edit-btn");

    if (State.studentEditMode) {
        viewDiv.classList.add("hidden");
        formDiv.classList.remove("hidden");
        editBtn.innerText = "Cancel";

        // Prepopulate form fields
        document.getElementById("se-name").value = State.currentUser.fullName;
        document.getElementById("se-age").value = State.currentUser.age;
        document.getElementById("se-school").value = State.currentUser.schoolName;
        document.getElementById("se-class").value = State.currentUser.className;
        document.getElementById("se-phone").value = State.currentUser.phone;
        document.getElementById("se-city").value = State.currentUser.city;
        document.getElementById("se-address").value = State.currentUser.address;
    } else {
        viewDiv.classList.remove("hidden");
        formDiv.classList.add("hidden");
        editBtn.innerText = "Edit";
    }
}

function handleStudentProfileSubmit(event) {
    event.preventDefault();
    const updated = {
        ...State.currentUser,
        fullName: document.getElementById("se-name").value.trim(),
        age: parseInt(document.getElementById("se-age").value) || State.currentUser.age,
        schoolName: document.getElementById("se-school").value.trim(),
        className: document.getElementById("se-class").value.trim(),
        phone: document.getElementById("se-phone").value.trim(),
        city: document.getElementById("se-city").value.trim(),
        address: document.getElementById("se-address").value.trim()
    };

    // Update in local database
    const idx = State.students.findIndex(s => s.id === State.currentUser.id);
    if (idx !== -1) {
        State.students[idx] = updated;
    }
    State.currentUser = updated;
    saveToLocalStorage();
    
    State.studentEditMode = false;
    toggleStudentEdit();
    renderStudentDashboard();
    updateNavControls();
}

// ============================================================================
// 💼 SPONSOR DASHBOARD RENDERER
// ============================================================================
function renderSponsorDashboard() {
    if (!State.currentUser || State.currentRole !== 'sponsor') {
        navigateTo('home');
        return;
    }
    const sponsor = State.currentUser;

    // Set Welcome Header
    document.getElementById("sponsor-welcome-title").innerText = `Welcome back, ${sponsor.fullName}`;

    // Fill profile detail fields
    document.getElementById("sp-sponsor-name").innerText = sponsor.fullName;
    document.getElementById("sp-sponsor-profession").innerText = sponsor.profession;
    document.getElementById("sp-sponsor-email").innerText = sponsor.email;
    document.getElementById("sp-sponsor-phone").innerText = sponsor.phone;
    document.getElementById("sp-sponsor-city").innerText = sponsor.city;
    document.getElementById("sp-sponsor-joined").innerText = new Date(sponsor.createdDate).toLocaleDateString();

    // Sponsoring status child cards
    const childBox = document.getElementById("sponsored-child-info");
    const emptyChildBox = document.getElementById("no-sponsored-child");

    if (sponsor.studentId) {
        const studentObj = State.students.find(s => s.id === sponsor.studentId);
        if (studentObj) {
            emptyChildBox.classList.add("hidden");
            childBox.classList.remove("hidden");
            document.getElementById("sc-name").innerText = studentObj.fullName;
            document.getElementById("sc-school").innerText = studentObj.schoolName;
            document.getElementById("sc-class-city").innerText = `${studentObj.className} • ${studentObj.city}`;
        }
    } else {
        childBox.classList.add("hidden");
        emptyChildBox.classList.remove("hidden");
    }

    // Populate Request History Log list
    const reqsContainer = document.getElementById("sponsor-requests-container");
    reqsContainer.innerHTML = "";

    const myRequests = State.requests.filter(r => r.sponsorId === sponsor.id);
    if (myRequests.length === 0) {
        reqsContainer.innerHTML = `<p class="text-xs text-slate-400 italic py-4 text-center">No submitted request logs found.</p>`;
        return;
    }

    myRequests.forEach(req => {
        const studentObj = State.students.find(s => s.id === req.studentId);
        const name = studentObj ? studentObj.fullName : "Student #" + req.studentId;
        const details = studentObj ? `${studentObj.className} • ${studentObj.schoolName}` : "";

        const div = document.createElement("div");
        div.className = "py-3 flex justify-between items-center";
        div.innerHTML = `
            <div>
                <p class="font-bold text-slate-800">${name}</p>
                <p class="text-[10px] text-slate-400 mt-0.5">${details}</p>
            </div>
            <div class="text-right">
                <span class="px-2 py-0.5 font-bold rounded text-[9px] uppercase tracking-wider bg-green-50 text-green-700">
                    ● ${req.status}
                </span>
                <p class="text-[9px] text-slate-400 mt-1 font-mono">${req.requestDate}</p>
            </div>
        `;
        reqsContainer.appendChild(div);
    });
}

function toggleSponsorEdit() {
    State.sponsorEditMode = !State.sponsorEditMode;
    const viewDiv = document.getElementById("sponsor-profile-view");
    const formDiv = document.getElementById("sponsor-profile-form");
    const editBtn = document.getElementById("sponsor-edit-btn");

    if (State.sponsorEditMode) {
        viewDiv.classList.add("hidden");
        formDiv.classList.remove("hidden");
        editBtn.innerText = "Cancel";

        // Prepopulate form fields
        document.getElementById("spe-name").value = State.currentUser.fullName;
        document.getElementById("spe-profession").value = State.currentUser.profession;
        document.getElementById("spe-phone").value = State.currentUser.phone;
        document.getElementById("spe-city").value = State.currentUser.city;
    } else {
        viewDiv.classList.remove("hidden");
        formDiv.classList.add("hidden");
        editBtn.innerText = "Edit";
    }
}

function handleSponsorProfileSubmit(event) {
    event.preventDefault();
    const updated = {
        ...State.currentUser,
        fullName: document.getElementById("spe-name").value.trim(),
        profession: document.getElementById("spe-profession").value.trim(),
        phone: document.getElementById("spe-phone").value.trim(),
        city: document.getElementById("spe-city").value.trim()
    };

    // Update in local database
    const idx = State.sponsors.findIndex(sp => sp.id === State.currentUser.id);
    if (idx !== -1) {
        State.sponsors[idx] = updated;
    }
    State.currentUser = updated;
    saveToLocalStorage();

    State.sponsorEditMode = false;
    toggleSponsorEdit();
    renderSponsorDashboard();
    updateNavControls();
}

// ============================================================================
// ✉️ CONTACT US FORM HANDLER
// ============================================================================
function handleContactSubmit(event) {
    event.preventDefault();
    const name = document.getElementById("contact-name").value;
    const email = document.getElementById("contact-email").value;
    const msg = document.getElementById("contact-message").value;

    console.log("Contact Inquire Logged:", { name, email, msg });

    // Display feedback
    document.getElementById("contact-form").classList.add("hidden");
    document.getElementById("contact-success").classList.remove("hidden");

    // Reset fields
    document.getElementById("contact-name").value = "";
    document.getElementById("contact-email").value = "";
    document.getElementById("contact-message").value = "";
}

// ============================================================================
// 🚀 INITIATE ON MODULE LOAD
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
    initLocalDatabase();
});
