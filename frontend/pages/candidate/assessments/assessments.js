
document.addEventListener("DOMContentLoaded", () => {
    initializeSidebar();
    initializeAssessmentFilters();
    initializeAssessmentSearch();
    createPracticeAssessments();
    initializeAssessmentActions();
    initializeLogout();
    updateAssessmentCount();
    setActiveNavigation();
});

/* =====================================================
   QUESTION BANK
===================================================== */

const questionBank = {
    "Advanced Python Assessment": [
        { q: "Which data type is immutable in Python?", o: ["List", "Dictionary", "Tuple", "Set"], a: 2, e: "Tuples cannot be modified after creation." },
        { q: "What does len() return?", o: ["Memory size", "Number of elements", "Data type", "Index"], a: 1, e: "len() returns the number of elements." },
        { q: "Which keyword defines a function?", o: ["func", "define", "def", "function"], a: 2, e: "Python uses the def keyword." },
        { q: "What is the output of 2 ** 3?", o: ["6", "8", "9", "5"], a: 1, e: "** is the exponentiation operator." },
        { q: "Which statement handles exceptions?", o: ["if-else", "try-except", "for", "while"], a: 1, e: "try-except handles exceptions." }
    ],

    "Machine Learning Fundamentals": [
        { q: "Which is a supervised learning algorithm?", o: ["K-Means", "Linear Regression", "PCA", "Apriori"], a: 1, e: "Linear Regression learns from labelled data." },
        { q: "What is overfitting?", o: ["Poor training performance", "Memorizing training data", "Missing data", "Data cleaning"], a: 1, e: "Overfitting occurs when a model learns training noise too closely." },
        { q: "Which metric is used for regression?", o: ["Accuracy", "F1-score", "RMSE", "Precision"], a: 2, e: "RMSE measures regression prediction error." },
        { q: "Which algorithm is used for clustering?", o: ["K-Means", "Linear Regression", "Logistic Regression", "Naive Bayes"], a: 0, e: "K-Means groups similar data points." },
        { q: "What is a training dataset?", o: ["Data used to train a model", "Only test data", "Output report", "Database schema"], a: 0, e: "Training data is used by the model to learn patterns." }
    ],

    "SQL & Database Engineering": [
        { q: "Which command retrieves records?", o: ["INSERT", "SELECT", "UPDATE", "DELETE"], a: 1, e: "SELECT retrieves data from a table." },
        { q: "Which key uniquely identifies a row?", o: ["Foreign key", "Primary key", "Candidate value", "Index only"], a: 1, e: "A primary key uniquely identifies each row." },
        { q: "Which clause filters grouped records?", o: ["WHERE", "ORDER BY", "HAVING", "LIMIT"], a: 2, e: "HAVING filters groups after GROUP BY." },
        { q: "What does JOIN do?", o: ["Deletes tables", "Combines related rows", "Creates users", "Renames columns"], a: 1, e: "JOIN combines rows from related tables." },
        { q: "Which command removes a table?", o: ["DELETE", "REMOVE", "DROP", "CLEAR"], a: 2, e: "DROP TABLE removes the table structure and its data." }
    ],

    "Data Structures & Algorithms": [
        { q: "Which data structure follows FIFO?", o: ["Stack", "Queue", "Tree", "Graph"], a: 1, e: "Queue follows First In First Out." },
        { q: "Which data structure follows LIFO?", o: ["Queue", "Stack", "Array", "Graph"], a: 1, e: "Stack follows Last In First Out." },
        { q: "Binary search requires which condition?", o: ["Unsorted data", "Sorted data", "Duplicate data", "No condition"], a: 1, e: "Binary search works on sorted data." },
        { q: "What is the average time complexity of hash table lookup?", o: ["O(n)", "O(log n)", "O(1)", "O(n²)"], a: 2, e: "Average hash table lookup is O(1)." },
        { q: "Which traversal visits the root first?", o: ["Inorder", "Postorder", "Preorder", "Level order"], a: 2, e: "Preorder traversal visits root, left, then right." }
    ],

    "Backend API Development": [
        { q: "What does REST stand for?", o: ["Representational State Transfer", "Remote Server Technology", "Request Execution Service", "Resource System Transfer"], a: 0, e: "REST stands for Representational State Transfer." },
        { q: "Which HTTP method creates a resource?", o: ["GET", "POST", "DELETE", "HEAD"], a: 1, e: "POST is commonly used to create resources." },
        { q: "What does HTTP 404 mean?", o: ["Success", "Unauthorized", "Not Found", "Server Error"], a: 2, e: "404 indicates that the requested resource was not found." },
        { q: "Which format is commonly used for API data?", o: ["JSON", "MP3", "EXE", "PNG"], a: 0, e: "JSON is widely used for API communication." },
        { q: "What is authentication?", o: ["Checking identity", "Deleting data", "Sorting records", "Compressing files"], a: 0, e: "Authentication verifies who a user is." }
    ],

    "Cloud Engineering Assessment": [
        { q: "Which model provides virtual machines over the internet?", o: ["SaaS", "IaaS", "PaaS", "DBaaS"], a: 1, e: "IaaS provides infrastructure such as virtual machines." },
        { q: "What does scalability mean?", o: ["Increasing system capacity", "Deleting servers", "Changing passwords", "Removing backups"], a: 0, e: "Scalability means handling increased or decreased workload." },
        { q: "Which service model provides ready-to-use software?", o: ["IaaS", "PaaS", "SaaS", "LAN"], a: 2, e: "SaaS provides software over the internet." },
        { q: "What is cloud storage?", o: ["Local RAM", "Internet-based data storage", "CPU cache", "A programming language"], a: 1, e: "Cloud storage stores data on remote infrastructure." },
        { q: "What is a virtual machine?", o: ["Physical keyboard", "Software-based computer", "Database query", "Network cable"], a: 1, e: "A virtual machine emulates a computer system." }
    ],

    "Aptitude Assessment": [
        { q: "What is 20% of 250?", o: ["25", "40", "50", "60"], a: 2, e: "250 × 20/100 = 50." },
        { q: "Find the next number: 2, 4, 8, 16, ?", o: ["20", "24", "32", "36"], a: 2, e: "Each number is multiplied by 2." },
        { q: "A product costs ₹500 and has a 10% discount. What is the selling price?", o: ["₹400", "₹450", "₹475", "₹490"], a: 1, e: "10% of 500 is 50, so the price is ₹450." },
        { q: "What is the average of 10, 20 and 30?", o: ["15", "20", "25", "30"], a: 1, e: "(10 + 20 + 30) / 3 = 20." },
        { q: "If 5 workers finish a task in 10 days, how many worker-days are required?", o: ["15", "25", "50", "100"], a: 2, e: "5 × 10 = 50 worker-days." }
    ],

    "Coding Practice": [
        { q: "Which Python keyword starts a loop over a sequence?", o: ["repeat", "for", "iterate", "loop"], a: 1, e: "The for keyword iterates over a sequence." },
        { q: "Which operator checks equality in Python?", o: ["=", "==", "!=", "==="], a: 1, e: "== compares two values for equality." },
        { q: "What does a function return if no return statement is used?", o: ["0", "False", "None", "Error"], a: 2, e: "A Python function returns None by default." },
        { q: "Which structure stores key-value pairs?", o: ["List", "Tuple", "Dictionary", "String"], a: 2, e: "A dictionary stores key-value pairs." },
        { q: "Which keyword exits a loop immediately?", o: ["stop", "exit", "break", "return"], a: 2, e: "break terminates the current loop." }
    ],

    "HR & Communication Practice": [
        { q: "What should you do when you do not know an interview answer?", o: ["Guess confidently", "Admit it honestly and explain your approach", "Ignore the interviewer", "Change the topic"], a: 1, e: "Honesty and a clear problem-solving approach are better." },
        { q: "Which is a good response to 'Tell me about yourself'?", o: ["Only family details", "A concise professional introduction", "A long unrelated story", "Only salary expectations"], a: 1, e: "Introduce your education, skills, projects and career interests." },
        { q: "What is active listening?", o: ["Interrupting", "Listening carefully and responding appropriately", "Ignoring questions", "Speaking continuously"], a: 1, e: "Active listening involves attention and meaningful responses." },
        { q: "How should you respond to constructive feedback?", o: ["Argue immediately", "Ignore it", "Understand it and improve", "Blame others"], a: 2, e: "Use constructive feedback to improve your performance." },
        { q: "What is teamwork?", o: ["Working against others", "Collaborating toward a shared goal", "Avoiding responsibility", "Working without communication"], a: 1, e: "Teamwork means collaborating toward a common objective." }
    ],

    "Company Placement Practice": [
        { q: "Which data structure is commonly used for BFS?", o: ["Stack", "Queue", "Heap", "Hash map"], a: 1, e: "BFS uses a queue to explore nodes level by level." },
        { q: "Which SQL command changes existing records?", o: ["INSERT", "UPDATE", "CREATE", "SELECT"], a: 1, e: "UPDATE modifies existing records." },
        { q: "Which OOP concept allows the same method name with different implementations?", o: ["Encapsulation", "Polymorphism", "Abstraction", "Compilation"], a: 1, e: "Polymorphism allows different implementations through a common interface." },
        { q: "Which protocol is used for secure web communication?", o: ["HTTP", "FTP", "HTTPS", "SMTP"], a: 2, e: "HTTPS uses encryption to secure web communication." },
        { q: "Which of these is a version control system?", o: ["Git", "MySQL", "Flask", "NumPy"], a: 0, e: "Git tracks changes in source code." }
    ]
};


/* =====================================================
   STORAGE
===================================================== */

const RESULT_STORAGE_KEY = "devrecruitAssessmentResults";

function getSavedResults() {
    try {
        return JSON.parse(localStorage.getItem(RESULT_STORAGE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveResult(name, result) {
    const results = getSavedResults();
    results[name] = result;
    localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(results));
}


/* =====================================================
   EXTRA PRACTICE CARDS
===================================================== */

function createPracticeAssessments() {
    const existingNames = new Set(
        [...document.querySelectorAll(".assessment-action")]
            .map(button => button.dataset.assessment)
            .filter(Boolean)
    );

    const names = [
        "Aptitude Assessment",
        "Coding Practice",
        "HR & Communication Practice",
        "Company Placement Practice"
    ];

    const firstCard = document.querySelector(".assessment-action");
    const container = firstCard?.closest(".assessment-grid, .assessments-grid, #assessmentList, .assessment-list")
        || firstCard?.parentElement;

    if (!container) return;

    const section = document.createElement("section");
    section.className = "assessment-practice-section";
    section.innerHTML = `
        <h2>Additional Practice Assessments</h2>
        <p>Build your skills with extra practice categories.</p>
        <div class="assessment-practice-grid"></div>
    `;

    const grid = section.querySelector(".assessment-practice-grid");

    names.forEach(name => {
        if (existingNames.has(name)) return;

        const card = document.createElement("article");
        card.className = "assessment-card";
        card.innerHTML = `
            <div class="assessment-card-content">
                <h3>${name}</h3>
                <p>Practice assessment · ${questionBank[name].length} questions</p>
                <span class="assessment-status pending">Practice</span>
                <button type="button"
                    class="assessment-action start-assessment"
                    data-assessment="${name}">
                    Start Practice
                </button>
            </div>
        `;
        grid.appendChild(card);
    });

    if (grid.children.length) {
        container.insertAdjacentElement("afterend", section);
    }
}


/* =====================================================
   ASSESSMENT ENGINE
===================================================== */

let currentAssessment = null;
let currentQuestions = [];
let currentAnswers = [];
let currentQuestionIndex = 0;
let assessmentTimer = null;
let remainingSeconds = 15 * 60;

function startAssessment(name) {
    const questions = questionBank[name];

    if (!questions) {
        showToast("Question bank is not available for this assessment.");
        return;
    }

    currentAssessment = name;
    currentQuestions = questions;
    currentAnswers = new Array(questions.length).fill(null);
    currentQuestionIndex = 0;
    remainingSeconds = 15 * 60;

    showAssessmentWindow();
    renderQuestion();
    startTimer();
}

function showAssessmentWindow() {
    closeAssessmentWindow();

    const overlay = document.createElement("div");
    overlay.id = "assessment-engine";
    overlay.innerHTML = `
        <div class="assessment-modal">
            <div class="assessment-modal-header">
                <div>
                    <h2 id="assessment-title"></h2>
                    <p>Answer all questions and submit your assessment.</p>
                </div>
                <button type="button" id="assessment-close" aria-label="Close">×</button>
            </div>

            <div class="assessment-progress">
                <div id="assessment-progress-bar"></div>
            </div>

            <div class="assessment-meta">
                <span id="assessment-counter"></span>
                <strong id="assessment-timer">15:00</strong>
            </div>

            <div id="assessment-question-area"></div>

            <div class="assessment-controls">
                <button type="button" id="assessment-prev">Previous</button>
                <button type="button" id="assessment-next">Next</button>
                <button type="button" id="assessment-submit">Submit Assessment</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("assessment-title").textContent = currentAssessment;

    document.getElementById("assessment-close").onclick = () => {
        if (confirm("Exit this assessment? Your current answers will not be saved.")) {
            closeAssessmentWindow();
        }
    };

    document.getElementById("assessment-prev").onclick = () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderQuestion();
        }
    };

    document.getElementById("assessment-next").onclick = () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            currentQuestionIndex++;
            renderQuestion();
        }
    };

    document.getElementById("assessment-submit").onclick = submitAssessment;
}

function renderQuestion() {
    const question = currentQuestions[currentQuestionIndex];
    const area = document.getElementById("assessment-question-area");

    document.getElementById("assessment-counter").textContent =
        `Question ${currentQuestionIndex + 1} of ${currentQuestions.length}`;

    document.getElementById("assessment-progress-bar").style.width =
        `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%`;

    area.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = question.q;
    area.appendChild(heading);

    const options = document.createElement("div");
    options.className = "assessment-options";

    question.o.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "assessment-option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "assessment-answer";
        radio.value = index;
        radio.checked = currentAnswers[currentQuestionIndex] === index;

        radio.addEventListener("change", () => {
            currentAnswers[currentQuestionIndex] = index;
        });

        const text = document.createElement("span");
        text.textContent = option;

        label.append(radio, text);
        options.appendChild(label);
    });

    area.appendChild(options);

    document.getElementById("assessment-prev").disabled = currentQuestionIndex === 0;

    document.getElementById("assessment-next").style.display =
        currentQuestionIndex === currentQuestions.length - 1 ? "none" : "inline-block";
}

function startTimer() {
    clearInterval(assessmentTimer);

    assessmentTimer = setInterval(() => {
        remainingSeconds--;

        const timer = document.getElementById("assessment-timer");
        if (!timer) {
            clearInterval(assessmentTimer);
            return;
        }

        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        timer.textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

        if (remainingSeconds <= 0) {
            clearInterval(assessmentTimer);
            showToast("Time is up. Submitting your assessment.");
            submitAssessment(true);
        }
    }, 1000);
}

function submitAssessment(autoSubmit = false) {
    if (!autoSubmit && !confirm("Are you sure you want to submit your answers?")) {
        return;
    }

    clearInterval(assessmentTimer);

    let correct = 0;

    const review = currentQuestions.map((question, index) => {
        const selected = currentAnswers[index];
        const isCorrect = selected === question.a;

        if (isCorrect) correct++;

        return {
            question: question.q,
            options: question.o,
            selected,
            correct: question.a,
            explanation: question.e,
            isCorrect
        };
    });

    const total = currentQuestions.length;
    const percentage = Math.round((correct / total) * 100);

    const result = {
        name: currentAssessment,
        correct,
        total,
        percentage,
        date: new Date().toLocaleString(),
        review
    };

    saveResult(currentAssessment, result);
    closeAssessmentWindow();
    showResult(result);
    updateAssessmentCount();
}

function closeAssessmentWindow() {
    clearInterval(assessmentTimer);
    document.getElementById("assessment-engine")?.remove();
}


/* =====================================================
   RESULT DETAILS
===================================================== */

function viewAssessmentResult(name) {
    const saved = getSavedResults()[name];

    if (saved) {
        showResult(saved);
        return;
    }

    const demoResults = {
        "SQL & Database Engineering": { percentage: 86, total: 20 },
        "Data Structures & Algorithms": { percentage: 81, total: 40 },
        "Backend API Development": { percentage: 74, total: 25 }
    };

    const demo = demoResults[name];

    if (demo) {
        showDemoResult(name, demo.percentage, demo.total);
    } else {
        showToast("No completed result found. Start this assessment first.");
    }
}

function showResult(result) {
    const overlay = document.createElement("div");
    overlay.className = "assessment-result-overlay";

    const reviewHTML = result.review.map((item, index) => `
        <div class="result-review-item">
            <h4>Q${index + 1}. ${escapeHTML(item.question)}</h4>
            <p>Your answer: ${item.selected === null ? "Not answered" : escapeHTML(item.options[item.selected])}</p>
            <p>Correct answer: ${escapeHTML(item.options[item.correct])}</p>
            <p>${item.isCorrect ? "Correct" : "Incorrect"} — ${escapeHTML(item.explanation)}</p>
        </div>
    `).join("");

    overlay.innerHTML = `
        <div class="assessment-result-modal">
            <button type="button" class="result-close">×</button>
            <h2>Assessment Result</h2>
            <h3>${escapeHTML(result.name)}</h3>
            <div class="result-score">${result.percentage}%</div>
            <p>${result.correct} correct out of ${result.total} questions</p>
            <p>Completed: ${escapeHTML(result.date)}</p>
            <h3>Answer Review</h3>
            ${reviewHTML}
        </div>
    `;

    document.body.appendChild(overlay);
    overlay.querySelector(".result-close").onclick = () => overlay.remove();
}

function showDemoResult(name, percentage, total) {
    const overlay = document.createElement("div");
    overlay.className = "assessment-result-overlay";

    overlay.innerHTML = `
        <div class="assessment-result-modal">
            <button type="button" class="result-close">×</button>
            <h2>Assessment Result</h2>
            <h3>${escapeHTML(name)}</h3>
            <div class="result-score">${percentage}%</div>
            <p>Preloaded dashboard score · ${total} questions</p>
            <p class="demo-result-note">
                This is the existing sample score displayed on the dashboard.
                Individual answer history is not available for this preloaded result.
            </p>
        </div>
    `;

    document.body.appendChild(overlay);
    overlay.querySelector(".result-close").onclick = () => overlay.remove();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


/* =====================================================
   BUTTON ACTIONS
===================================================== */

function initializeAssessmentActions() {
    document.addEventListener("click", event => {
        const startButton = event.target.closest(".start-assessment");
        const resultButton = event.target.closest(".view-result");

        if (startButton) {
            const name = startButton.dataset.assessment;
            if (name) startAssessment(name);
        }

        if (resultButton) {
            const name = resultButton.dataset.assessment;
            if (name) viewAssessmentResult(name);
        }
    });
}


/* =====================================================
   FILTERS AND SEARCH
===================================================== */

function initializeAssessmentFilters() {
    const filters = document.querySelectorAll("[data-filter]");

    filters.forEach(filter => {
        filter.addEventListener("click", () => {
            const selected = filter.dataset.filter;

            document.querySelectorAll("[data-filter]").forEach(item => {
                item.classList.remove("active");
            });

            filter.classList.add("active");

            document.querySelectorAll(".assessment-card").forEach(card => {
                const status = card.querySelector(".assessment-status")?.textContent
                    ?.trim().toLowerCase() || "";

                card.style.display =
                    selected === "all" ||
                    status.includes(selected.toLowerCase())
                        ? ""
                        : "none";
            });
        });
    });
}

function initializeAssessmentSearch() {
    const search = document.querySelector(
        "#assessmentSearch, .assessment-search input, input[placeholder*='Search']"
    );

    if (!search) return;

    search.addEventListener("input", () => {
        const query = search.value.toLowerCase();

        document.querySelectorAll(".assessment-card").forEach(card => {
            card.style.display = card.textContent.toLowerCase().includes(query)
                ? ""
                : "none";
        });
    });
}


/* =====================================================
   SIDEBAR, LOGOUT AND COUNTS
===================================================== */

function initializeSidebar() {
    const toggle = document.querySelector(".sidebar-toggle");
    const sidebar = document.querySelector(".sidebar");

    if (toggle && sidebar) {
        toggle.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }
}

function initializeLogout() {
    document.querySelectorAll(".logout-btn, [data-action='logout']").forEach(button => {
        button.addEventListener("click", () => {
            sessionStorage.clear();
            window.location.href = "../login/index.html";
        });
    });
}

function updateAssessmentCount() {
    const count = document.querySelector("#assessmentCount, .assessment-count");

    if (count) {
        count.textContent = document.querySelectorAll(".assessment-card").length;
    }
}

function setActiveNavigation() {
    document.querySelectorAll(".sidebar a, .nav-link").forEach(link => {
        if (link.href && link.href === window.location.href) {
            link.classList.add("active");
        }
    });
}


/* =====================================================
   TOAST MESSAGE
===================================================== */

function showToast(message) {
    document.querySelector(".assessment-toast")?.remove();

    const toast = document.createElement("div");
    toast.className = "assessment-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}


/* =====================================================
   ASSESSMENT ENGINE STYLES
===================================================== */

const assessmentStyles = document.createElement("style");

assessmentStyles.textContent = `
#assessment-engine,
.assessment-result-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(15, 23, 42, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    overflow-y: auto;
}

.assessment-modal,
.assessment-result-modal {
    width: min(720px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    background: #ffffff;
    color: #1e293b;
    border-radius: 16px;
    padding: 28px;
    box-shadow: 0 20px 60px rgba(0,0,0,.2);
}

.assessment-modal-header {
    display: flex;
    justify-content: space-between;
    gap: 15px;
}

.assessment-modal-header h2,
.assessment-result-modal h2 {
    margin-top: 0;
}

#assessment-close,
.result-close {
    border: 0;
    background: transparent;
    font-size: 28px;
    cursor: pointer;
    align-self: flex-start;
}

.assessment-progress {
    height: 8px;
    background: #e2e8f0;
    border-radius: 20px;
    margin: 20px 0;
    overflow: hidden;
}

#assessment-progress-bar {
    height: 100%;
    width: 0;
    background: #4f46e5;
    transition: width .2s;
}

.assessment-meta,
.assessment-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 18px 0;
}

#assessment-timer {
    color: #dc2626;
    font-size: 18px;
}

#assessment-question-area h3 {
    line-height: 1.5;
    margin: 25px 0;
}

.assessment-options {
    display: grid;
    gap: 12px;
}

.assessment-option {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    cursor: pointer;
}

.assessment-option:has(input:checked) {
    border-color: #4f46e5;
    background: #eef2ff;
}

.assessment-controls button {
    border: 0;
    border-radius: 8px;
    padding: 11px 16px;
    background: #4f46e5;
    color: white;
    cursor: pointer;
}

.assessment-controls button:disabled {
    opacity: .4;
    cursor: not-allowed;
}

#assessment-submit {
    background: #15803d;
}

.result-score {
    font-size: 48px;
    font-weight: 700;
    color: #4f46e5;
    margin: 15px 0;
}

.result-review-item {
    padding: 14px;
    margin: 12px 0;
    background: #f8fafc;
    border-radius: 10px;
}

.demo-result-note {
    background: #f1f5f9;
    padding: 12px;
    border-radius: 8px;
    line-height: 1.5;
}

.assessment-toast {
    position: fixed;
    bottom: 25px;
    right: 25px;
    z-index: 100000;
    background: #1e293b;
    color: white;
    padding: 14px 20px;
    border-radius: 8px;
    box-shadow: 0 5px 20px rgba(0,0,0,.2);
}

.assessment-practice-section {
    margin-top: 30px;
}

.assessment-practice-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 18px;
}

.assessment-practice-grid .assessment-card {
    padding: 20px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background: white;
    color: #1e293b;
}

.assessment-practice-grid button {
    margin-top: 12px;
}

@media(max-width: 600px) {
    .assessment-modal,
    .assessment-result-modal {
        padding: 18px;
    }

    .assessment-controls {
        flex-wrap: wrap;
    }
}
`;

document.head.appendChild(assessmentStyles);
