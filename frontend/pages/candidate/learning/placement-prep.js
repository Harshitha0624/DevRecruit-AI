
"use strict";

(function () {
    const companies = [
        ["Infosys", "IT Services", "Aptitude, pseudocode, coding and technical interviews."],
        ["TCS", "IT Services", "Quantitative aptitude, reasoning, verbal and coding."],
        ["Wipro", "IT Services", "Aptitude, communication and programming."],
        ["Accenture", "IT Services", "Cognitive, technical assessment and coding."],
        ["Cognizant", "IT Services", "Aptitude, technical fundamentals and projects."],
        ["Capgemini", "IT Services", "Aptitude, technical MCQs and coding."],
        ["HCLTech", "IT Services", "Programming, projects and technical interviews."],
        ["Tech Mahindra", "IT Services", "Aptitude, communication and technical skills."],
        ["LTIMindtree", "IT Services", "Reasoning, coding and CS fundamentals."],
        ["Mphasis", "IT Services", "Aptitude, programming and technical basics."],
        ["Amazon", "Product Companies", "DSA, algorithms and leadership principles."],
        ["Microsoft", "Product Companies", "Coding, algorithms and behavioural interviews."],
        ["Google", "Product Companies", "Algorithms and advanced problem-solving."],
        ["IBM", "Product Companies", "Programming and technical assessment."],
        ["Oracle", "Product Companies", "SQL, databases and programming."],
        ["Adobe", "Product Companies", "Coding, DSA and technical discussions."],
        ["Cisco", "Product Companies", "Networking, OS and programming."],
        ["Intel", "Product Companies", "C/C++, architecture and operating systems."],
        ["Dell Technologies", "Product Companies", "Technical fundamentals and problem-solving."],
        ["Qualcomm", "Product Companies", "C/C++, embedded systems and architecture."],
        ["Zoho", "Indian Technology", "Practical coding, databases and programming."],
        ["Flipkart", "Indian Technology", "DSA, algorithms and problem-solving."],
        ["Freshworks", "Indian Technology", "Coding, CS fundamentals and projects."],
        ["Swiggy", "Indian Technology", "DSA, backend and system design."],
        ["PhonePe", "Indian Technology", "Programming, DSA and backend fundamentals."]
    ].map(([name, group, focus]) => ({ name, group, focus }));

    const categories = [
        ["aptitude", "Quantitative Aptitude", "calculator"],
        ["reasoning", "Logical Reasoning", "brain"],
        ["technical", "Technical MCQs", "laptop-code"],
        ["coding", "Coding Practice", "code"],
        ["interview", "Interview Questions", "users"],
        ["papers", "Previous Papers & Resources", "file-pdf"]
    ];

    // Practice questions. These are preparation questions, not claimed official PYQs.
    const materials = {
        aptitude: [
            {
                q: "A number is increased by 20% and becomes 240. Find the original number.",
                options: ["180", "200", "220", "210"],
                answer: 1,
                explanation: "Original number = 240 / 1.20 = 200."
            },
            {
                q: "The average of five numbers is 24. What is their total?",
                options: ["100", "110", "120", "125"],
                answer: 2,
                explanation: "Total = Average × Number of values = 24 × 5 = 120."
            },
            {
                q: "A product costs ₹800 and is sold for ₹1,000. Find the profit percentage.",
                options: ["20%", "25%", "30%", "15%"],
                answer: 1,
                explanation: "Profit = 1000 - 800 = 200. Profit percentage = (200/800) × 100 = 25%."
            },
            {
                q: "A car travels 180 km in 3 hours. What is its average speed?",
                options: ["50 km/h", "55 km/h", "60 km/h", "65 km/h"],
                answer: 2,
                explanation: "Speed = Distance / Time = 180 / 3 = 60 km/h."
            },
            {
                q: "A can complete a task in 10 days. What part of the work does A complete in one day?",
                options: ["1/5", "1/10", "1/15", "1/20"],
                answer: 1,
                explanation: "One-day work = 1 / Total days = 1/10."
            },
            {
                q: "The ratio of two numbers is 3:5 and their sum is 64. Find the smaller number.",
                options: ["20", "24", "30", "40"],
                answer: 1,
                explanation: "Total parts = 8. One part = 64/8 = 8. Smaller number = 3 × 8 = 24."
            }
        ],

        reasoning: [
            {
                q: "Find the next number: 2, 4, 8, 16, __.",
                options: ["20", "24", "30", "32"],
                answer: 3,
                explanation: "Every number is multiplied by 2. Therefore, 16 × 2 = 32."
            },
            {
                q: "If CAT is coded as DBU, how is DOG coded?",
                options: ["EPH", "EOG", "FPH", "DPH"],
                answer: 0,
                explanation: "Each letter moves one position forward: D→E, O→P, G→H."
            },
            {
                q: "A person walks 5 km north and then 3 km east. In which direction are they from the starting point?",
                options: ["South-East", "North-East", "North-West", "South-West"],
                answer: 1,
                explanation: "The person moved north and east, so the direction is North-East."
            },
            {
                q: "Find the odd one out: 4, 9, 16, 20, 25.",
                options: ["9", "16", "20", "25"],
                answer: 2,
                explanation: "4, 9, 16 and 25 are perfect squares. 20 is not."
            },
            {
                q: "Complete the series: A, C, E, G, __.",
                options: ["H", "I", "J", "K"],
                answer: 1,
                explanation: "Every alternate alphabet is selected: A, C, E, G, I."
            }
        ],

        technical: [
            {
                q: "Which OOP concept allows one interface to have multiple implementations?",
                options: ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction"],
                answer: 2,
                explanation: "Polymorphism allows the same interface or method name to behave differently in different contexts."
            },
            {
                q: "Which key uniquely identifies each row in a database table?",
                options: ["Foreign key", "Primary key", "Composite attribute", "Duplicate key"],
                answer: 1,
                explanation: "A primary key uniquely identifies each record in a table."
            },
            {
                q: "Which SQL command retrieves records from a table?",
                options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
                answer: 2,
                explanation: "SELECT is used to retrieve data from database tables."
            },
            {
                q: "Which protocol is connection-oriented?",
                options: ["UDP", "TCP", "IP", "DNS"],
                answer: 1,
                explanation: "TCP establishes a connection and provides reliable, ordered data delivery."
            },
            {
                q: "What is a deadlock in an operating system?",
                options: [
                    "A process executing normally",
                    "A process waiting for CPU time",
                    "Processes waiting indefinitely for resources held by one another",
                    "A completed process"
                ],
                answer: 2,
                explanation: "Deadlock occurs when processes are stuck waiting for resources held by other processes."
            },
            {
                q: "What is the average lookup time of a hash table?",
                options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
                answer: 2,
                explanation: "Average lookup is O(1) with a suitable hash function and controlled collisions."
            },
            {
                q: "Which SQL clause filters grouped records?",
                options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
                answer: 1,
                explanation: "HAVING filters groups after GROUP BY."
            },
            {
                q: "Which data structure follows LIFO?",
                options: ["Queue", "Stack", "Tree", "Graph"],
                answer: 1,
                explanation: "Stack follows Last In, First Out."
            }
        ],

        coding: [
            {
                q: "Reverse a string.",
                description: "Given a string, print its reverse.",
                input: "hello",
                output: "olleh",
                solution: `text = "hello"
print(text[::-1])`,
                explanation: "Python slicing with [::-1] traverses the string from the end to the beginning."
            },
            {
                q: "Check whether a string is a palindrome.",
                description: "A palindrome reads the same forward and backward.",
                input: "madam",
                output: "Palindrome",
                solution: `word = "madam"

if word == word[::-1]:
    print("Palindrome")
else:
    print("Not Palindrome")`,
                explanation: "Compare the original string with its reversed version."
            },
            {
                q: "Find the largest number in an array.",
                description: "Find the maximum value in the given list.",
                input: "[10, 25, 8, 40, 15]",
                output: "40",
                solution: `numbers = [10, 25, 8, 40, 15]
largest = numbers[0]

for num in numbers:
    if num > largest:
        largest = num

print(largest)`,
                explanation: "Start with the first value and update largest whenever a greater value is found."
            },
            {
                q: "Check whether a number is prime.",
                description: "A prime number has exactly two positive factors: 1 and itself.",
                input: "17",
                output: "Prime",
                solution: `n = 17
is_prime = n > 1

for i in range(2, int(n ** 0.5) + 1):
    if n % i == 0:
        is_prime = False
        break

print("Prime" if is_prime else "Not Prime")`,
                explanation: "It is sufficient to check divisors up to the square root of the number."
            },
            {
                q: "Print the Fibonacci series.",
                description: "Print the first seven terms of the Fibonacci sequence.",
                input: "7",
                output: "0 1 1 2 3 5 8",
                solution: `a, b = 0, 1

for _ in range(7):
    print(a, end=" ")
    a, b = b, a + b`,
                explanation: "Each new term is the sum of the previous two terms."
            },
            {
                q: "Find the second-largest distinct number.",
                description: "Find the second-largest unique value in an array.",
                input: "[10, 20, 5, 20, 15]",
                output: "15",
                solution: `numbers = [10, 20, 5, 20, 15]
unique = sorted(set(numbers))

if len(unique) >= 2:
    print(unique[-2])
else:
    print("No second-largest value")`,
                explanation: "set removes duplicates and sorting places the values in ascending order."
            }
        ],

        interview: [
            {
                q: "Tell me about yourself.",
                a: "Introduce your education, strongest technical skills, relevant projects or internships, and the kind of role you are seeking. Keep it concise and relevant."
            },
            {
                q: "Explain your final-year project.",
                a: "Explain the problem statement, objective, architecture, technology stack, your individual contribution, challenges and outcome."
            },
            {
                q: "Why do you want to join this company?",
                a: "Connect the company's products, work, role requirements and learning opportunities with your genuine career interests."
            },
            {
                q: "What are your strengths?",
                a: "Choose two or three genuine strengths and support each with a real example from academics, internships or projects."
            },
            {
                q: "How do you handle a disagreement in a team?",
                a: "Listen to the other person's reasoning, compare solutions objectively and work towards the best result for the team."
            },
            {
                q: "What is your biggest technical challenge?",
                a: "Describe a genuine technical problem, how you investigated it, what solution you implemented and what you learned."
            },
            {
                q: "Where do you see yourself in five years?",
                a: "Explain your intention to build strong professional skills, take greater responsibility and contribute to meaningful projects."
            }
        ]
    };

    const resources = [
        {
            title: "IndiaBIX Aptitude Practice",
            url: "https://www.indiabix.com/aptitude/questions-and-answers/"
        },
        {
            title: "IndiaBIX Logical Reasoning",
            url: "https://www.indiabix.com/logical-reasoning/questions-and-answers/"
        },
        {
            title: "GeeksforGeeks Interview Preparation",
            url: "https://www.geeksforgeeks.org/"
        },
        {
            title: "HackerRank Coding Practice",
            url: "https://www.hackerrank.com/domains/algorithms"
        },
        {
            title: "LeetCode Problems",
            url: "https://leetcode.com/problemset/"
        },
        {
            title: "W3Schools SQL",
            url: "https://www.w3schools.com/sql/"
        },
        {
            title: "Glassdoor Interview Experiences",
            url: "https://www.glassdoor.co.in/Interview/index.htm"
        },
        {
            title: "GitHub Interview Preparation Resources",
            url: "https://github.com/donnemartin/system-design-primer"
        }
    ];

    const progressKey = "devrecruit_placement_progress";
    let selectedCompany = null;
    let selectedCategory = "aptitude";
    let answers = {};
    let submitted = false;

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#39;"
        })[c]);
    }

    function getProgress() {
        try {
            return JSON.parse(localStorage.getItem(progressKey) || "{}");
        } catch {
            return {};
        }
    }

    function saveProgress(data) {
        localStorage.setItem(progressKey, JSON.stringify(data));
    }

    function injectStyles() {
        if (document.getElementById("placement-material-styles")) return;

        const style = document.createElement("style");
        style.id = "placement-material-styles";
        style.textContent = `
            #placementWorkspace { margin-top: 24px; }
            .pm-head { padding:24px; border-radius:16px; background:var(--card-bg,#f5f7fb); margin-bottom:18px; }
            .pm-head h2 { margin:8px 0; }
            .pm-muted { opacity:.72; }
            .pm-cats { display:flex; flex-wrap:wrap; gap:9px; margin:18px 0; }
            .pm-cat { padding:11px 15px; border:1px solid var(--border-color,#ddd); border-radius:9px; cursor:pointer; background:transparent; color:inherit; }
            .pm-cat.active { background:var(--primary-color,#2563eb); color:white; border-color:transparent; }
            .pm-content { padding:22px; border:1px solid var(--border-color,#ddd); border-radius:14px; }
            .pm-question { padding:17px; border:1px solid var(--border-color,#ddd); border-radius:12px; margin:14px 0; }
            .pm-options { display:grid; gap:8px; margin-top:12px; }
            .pm-option { padding:11px; border:1px solid var(--border-color,#ddd); border-radius:8px; text-align:left; background:transparent; color:inherit; cursor:pointer; }
            .pm-option.selected { border:2px solid var(--primary-color,#2563eb); }
            .pm-option.correct { background:#dcfce7; color:#166534; }
            .pm-option.wrong { background:#fee2e2; color:#991b1b; }
            .pm-explanation { margin-top:12px; padding:12px; background:var(--card-bg,#f5f7fb); border-radius:8px; }
            .pm-primary { padding:11px 18px; border:0; border-radius:9px; background:var(--primary-color,#2563eb); color:white; cursor:pointer; margin:8px 6px 8px 0; }
            .pm-secondary { padding:10px 16px; border:1px solid var(--border-color,#ddd); border-radius:9px; background:transparent; color:inherit; cursor:pointer; }
            .pm-code { padding:16px; overflow:auto; border-radius:10px; background:#172033; color:#e5e7eb; white-space:pre-wrap; }
            .pm-resource { display:block; padding:13px; border:1px solid var(--border-color,#ddd); border-radius:9px; margin:10px 0; color:inherit; text-decoration:none; }
            .pm-resource:hover { border-color:var(--primary-color,#2563eb); }
            .pm-result { padding:15px; margin:14px 0; border-radius:10px; background:var(--card-bg,#f5f7fb); }
            .pm-company-back { margin-bottom:14px; }
            .pm-progress { font-weight:600; }
            .pm-question h4 { margin-top:0; }
            @media(max-width:650px) { .pm-content,.pm-head { padding:14px; } .pm-cat { flex:1 1 45%; } }
        `;
        document.head.appendChild(style);
    }

    function renderCompanies() {
        const grid = document.getElementById("placementCompanyGrid");
        if (!grid) return;

        const search = (document.getElementById("placementCompanySearch")?.value || "").toLowerCase();
        const group = document.getElementById("placementCompanyGroup")?.value || "all";
        const progress = getProgress();

        const filtered = companies.filter(c =>
            c.name.toLowerCase().includes(search) &&
            (group === "all" || c.group === group)
        );

        grid.innerHTML = filtered.map(c => `
            <button type="button" class="placement-company-card"
                data-company="${escapeHTML(c.name)}">
                <span class="placement-company-icon"><i class="fa-solid fa-building"></i></span>
                <strong>${escapeHTML(c.name)}</strong>
                <small>${escapeHTML(c.group)}</small>
                <span class="placement-company-progress">
                    ${progress[c.name]?.length || 0}/6 categories completed
                </span>
                <span class="pm-muted">Open preparation →</span>
            </button>
        `).join("") || "<p>No companies found.</p>";
    }

    function renderWorkspace() {
        const workspace = document.getElementById("placementWorkspace");
        if (!workspace || !selectedCompany) return;

        const company = companies.find(c => c.name === selectedCompany);
        const completed = getProgress()[selectedCompany] || [];

        workspace.innerHTML = `
            <button class="pm-secondary pm-company-back" id="pmBack">← All companies</button>
            <div class="pm-head">
                <span class="pm-muted">COMPANY PLACEMENT PREPARATION</span>
                <h2>${escapeHTML(company.name)}</h2>
                <p>${escapeHTML(company.focus)}</p>
                <div class="pm-progress">${completed.length}/6 categories completed</div>
            </div>

            <div class="pm-cats">
                ${categories.map(([id, label]) => `
                    <button type="button" class="pm-cat ${selectedCategory === id ? "active" : ""}"
                        data-category="${id}">${label}</button>
                `).join("")}
            </div>

            <div class="pm-content" id="pmMaterialContent"></div>
        `;

        workspace.querySelector("#pmBack").addEventListener("click", () => {
            selectedCompany = null;
            workspace.innerHTML = "";
            document.getElementById("placementCompanyGrid")
                ?.scrollIntoView({ behavior: "smooth" });
        });

        workspace.querySelectorAll("[data-category]").forEach(button => {
            button.addEventListener("click", () => {
                selectedCategory = button.dataset.category;
                answers = {};
                submitted = false;
                renderWorkspace();
            });
        });

        renderMaterials();
    }

    function renderMaterials() {
        const area = document.getElementById("pmMaterialContent");
        if (!area) return;

        if (selectedCategory === "papers") {
            area.innerHTML = `
                <h3>${escapeHTML(selectedCompany)} - Previous Papers & Preparation Resources</h3>
                <p>Use these resources to find company interview experiences, aptitude practice and coding assessments.</p>
                <p class="pm-muted">These are external preparation resources, not a collection of verified official company question papers. Check the source and year before treating a question as a previous-year question.</p>
                ${resources.map(r => `
                    <a class="pm-resource" href="${escapeHTML(r.url)}" target="_blank" rel="noopener noreferrer">
                        ↗ ${escapeHTML(r.title)}
                    </a>
                `).join("")}
                <button class="pm-primary" id="pmMarkDone">Mark category completed</button>
            `;
            area.querySelector("#pmMarkDone").addEventListener("click", markDone);
            return;
        }

        if (selectedCategory === "coding") {
            const list = materials.coding;
            area.innerHTML = `
                <h3>${escapeHTML(selectedCompany)} - Coding Practice</h3>
                <p>Practice programming questions. Python solutions are provided below each problem.</p>
                ${list.map((q, i) => `
                    <article class="pm-question">
                        <h4>Problem ${i + 1}: ${escapeHTML(q.q)}</h4>
                        <p>${escapeHTML(q.description)}</p>
                        <p><strong>Sample input:</strong> ${escapeHTML(q.input)}</p>
                        <p><strong>Expected output:</strong> ${escapeHTML(q.output)}</p>
                        <button class="pm-secondary" data-solution="${i}">Show Python solution</button>
                        <div id="pmSolution${i}" hidden>
                            <pre class="pm-code"><code>${escapeHTML(q.solution)}</code></pre>
                            <p><strong>Explanation:</strong> ${escapeHTML(q.explanation)}</p>
                            <button class="pm-secondary" data-copy="${i}">Copy solution</button>
                        </div>
                    </article>
                `).join("")}
                <button class="pm-primary" id="pmMarkDone">Mark category completed</button>
            `;

            area.querySelectorAll("[data-solution]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const box = document.getElementById("pmSolution" + btn.dataset.solution);
                    box.hidden = !box.hidden;
                    btn.textContent = box.hidden ? "Show Python solution" : "Hide Python solution";
                });
            });

            area.querySelectorAll("[data-copy]").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const code = list[Number(btn.dataset.copy)].solution;
                    try {
                        await navigator.clipboard.writeText(code);
                        btn.textContent = "Copied!";
                    } catch {
                        alert("Clipboard unavailable. Select the code and copy it manually.");
                    }
                });
            });

            area.querySelector("#pmMarkDone").addEventListener("click", markDone);
            return;
        }

        if (selectedCategory === "interview") {
            area.innerHTML = `
                <h3>${escapeHTML(selectedCompany)} - Interview Questions & Answers</h3>
                <p>Practise answering aloud before revealing the suggested answer.</p>
                ${materials.interview.map((q, i) => `
                    <article class="pm-question">
                        <h4>${i + 1}. ${escapeHTML(q.q)}</h4>
                        <button class="pm-secondary" data-interview="${i}">Reveal sample answer</button>
                        <div id="pmInterview${i}" hidden>
                            <p class="pm-explanation">${escapeHTML(q.a)}</p>
                        </div>
                    </article>
                `).join("")}
                <button class="pm-primary" id="pmMarkDone">Mark category completed</button>
            `;

            area.querySelectorAll("[data-interview]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const box = document.getElementById("pmInterview" + btn.dataset.interview);
                    box.hidden = !box.hidden;
                    btn.textContent = box.hidden ? "Reveal sample answer" : "Hide answer";
                });
            });

            area.querySelector("#pmMarkDone").addEventListener("click", markDone);
            return;
        }

        const questions = materials[selectedCategory] || [];
        answers = {};
        submitted = false;

        area.innerHTML = `
            <h3>${escapeHTML(selectedCompany)} - ${categories.find(c => c[0] === selectedCategory)[1]}</h3>
            <p>Answer the questions and submit to see your score and explanations.</p>
            <div class="pm-muted">${questions.length} practice questions</div>
            ${questions.map((q, i) => `
                <article class="pm-question" data-question="${i}">
                    <h4>${i + 1}. ${escapeHTML(q.q)}</h4>
                    <div class="pm-options">
                        ${q.options.map((option, j) => `
                            <button type="button" class="pm-option"
                                data-question="${i}" data-answer="${j}">
                                ${String.fromCharCode(65 + j)}. ${escapeHTML(option)}
                            </button>
                        `).join("")}
                    </div>
                    <div class="pm-explanation" id="pmExplain${i}" hidden>
                        ${escapeHTML(q.explanation)}
                    </div>
                </article>
            `).join("")}
            <button class="pm-primary" id="pmSubmit">Submit answers</button>
            <button class="pm-secondary" id="pmReset">Reset quiz</button>
            <div id="pmResult"></div>
        `;

        area.querySelectorAll("[data-answer]").forEach(btn => {
            btn.addEventListener("click", () => {
                if (submitted) return;
                const q = Number(btn.dataset.question);
                answers[q] = Number(btn.dataset.answer);

                area.querySelectorAll(`[data-question="${q}"][data-answer]`)
                    .forEach(option => option.classList.remove("selected"));

                btn.classList.add("selected");
            });
        });

        area.querySelector("#pmSubmit").addEventListener("click", () => {
            submitted = true;
            let score = 0;

            questions.forEach((q, i) => {
                const selected = answers[i];
                const buttons = area.querySelectorAll(`[data-question="${i}"][data-answer]`);

                buttons.forEach(btn => {
                    const value = Number(btn.dataset.answer);
                    btn.disabled = true;
                    if (value === q.answer) btn.classList.add("correct");
                    if (value === selected && value !== q.answer) btn.classList.add("wrong");
                });

                if (selected === q.answer) score++;
                document.getElementById("pmExplain" + i).hidden = false;
            });

            document.getElementById("pmResult").innerHTML = `
                <div class="pm-result">
                    <h3>Your score: ${score}/${questions.length}</h3>
                    <p>${Math.round(score / questions.length * 100)}% accuracy</p>
                    <p>${score === questions.length ? "Excellent work!" : "Review the explanations and try again."}</p>
                </div>
            `;

            if (score === questions.length) markDone();
        });

        area.querySelector("#pmReset").addEventListener("click", renderMaterials);
    }

    function markDone() {
        const progress = getProgress();
        const completed = progress[selectedCompany] || [];
        const index = categories.findIndex(c => c[0] === selectedCategory);

        if (!completed.includes(index)) completed.push(index);

        progress[selectedCompany] = completed;
        saveProgress(progress);
        renderCompanies();
        renderWorkspace();
    }

    function selectCompany(name) {
        selectedCompany = name;
        selectedCategory = "aptitude";
        answers = {};
        submitted = false;
        renderWorkspace();

        document.getElementById("placementWorkspace")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function init() {
        injectStyles();

        const grid = document.getElementById("placementCompanyGrid");
        if (!grid) {
            console.error("Placement company grid was not found.");
            return;
        }

        document.getElementById("placementCompanySearch")
            ?.addEventListener("input", renderCompanies);

        document.getElementById("placementCompanyGroup")
            ?.addEventListener("change", renderCompanies);

        grid.addEventListener("click", event => {
            const button = event.target.closest("[data-company]");
            if (button) selectCompany(button.dataset.company);
        });

        renderCompanies();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
