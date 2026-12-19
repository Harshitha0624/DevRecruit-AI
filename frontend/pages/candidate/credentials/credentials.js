"use strict";

/* =========================================================
   DEVRECRUIT AI - CREDENTIALS & BLOCKCHAIN VERIFICATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    initializeSidebar();
    initializeLogout();
    initializeSharing();
    initializeHeroVerification();
    initializeCredentialAdvisor();
    initializeCredentialUpload();
    initializeQuickVerification();
    initializeCredentialFilters();
    loadCertificates();
});

/* =========================================================
   CONFIGURATION
========================================================= */

const API_BASE = `${(window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" ? "http://127.0.0.1:8000" : "")}/api/blockchain/certificates`;

function getAuthToken() {
    return (
        sessionStorage.getItem("devrecruit_candidate_token") ||
        sessionStorage.getItem("access_token") ||
        localStorage.getItem("devrecruit_candidate_token") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token")
    );
}

async function apiRequest(path, options = {}) {
    const token = getAuthToken();

    if (!token) {
        throw new Error("Please log in with your candidate account.");
    }

    const headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`
    };

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            data.message ||
            `Server error (${response.status})`
        );
    }

    return data;
}

/* =========================================================
   SIDEBAR
========================================================= */

function initializeSidebar() {
    const sidebar = document.getElementById("candidateSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const menuButton = document.getElementById("mobileMenuButton");
    const closeButton = document.getElementById("sidebarClose");

    if (!sidebar || !overlay) return;

    function openSidebar() {
        sidebar.classList.add("open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    menuButton?.addEventListener("click", openSidebar);
    closeButton?.addEventListener("click", closeSidebar);
    overlay.addEventListener("click", closeSidebar);

    document.querySelectorAll(".candidate-sidebar .nav-item")
        .forEach(item => {
            item.addEventListener("click", () => {
                if (window.innerWidth <= 900) {
                    closeSidebar();
                }
            });
        });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) closeSidebar();
    });
}

/* =========================================================
   STATUS MESSAGES
========================================================= */

function showMessage(elementId, message, isError = false) {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#ff7777" : "#65d6a0";
}

/* =========================================================
   UPLOAD CERTIFICATE
========================================================= */

function initializeCredentialUpload() {
    const fileInput = document.getElementById("certificateFile");
    const uploadButton = document.getElementById("uploadCertificateButton");

    if (!fileInput || !uploadButton) return;

    uploadButton.addEventListener("click", async () => {
        const file = fileInput.files?.[0];

        if (!file) {
            showMessage(
                "certificateUploadMessage",
                "Please select a certificate first.",
                true
            );
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg"
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage(
                "certificateUploadMessage",
                "Only PDF, PNG and JPG files are supported.",
                true
            );
            return;
        }

        const MAX_FILE_SIZE = 10 * 1024 * 1024;

        if (file.size > MAX_FILE_SIZE) {
            showMessage(
                "certificateUploadMessage",
                "File size must be below 10 MB.",
                true
            );
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        uploadButton.disabled = true;
        uploadButton.textContent = "Uploading...";

        try {
            const result = await apiRequest("/upload", {
                method: "POST",
                body: formData
            });

            showMessage(
                "certificateUploadMessage",
                `Certificate uploaded successfully. ID: ${result.certificate_id || result.id || "Created"}`
            );

            fileInput.value = "";

            await loadCertificates();

        } catch (error) {
            showMessage(
                "certificateUploadMessage",
                error.message,
                true
            );
        } finally {
            uploadButton.disabled = false;
            uploadButton.innerHTML =
                '<i class="fa-solid fa-cloud-arrow-up"></i> Upload Certificate';
        }
    });
}

/* =========================================================
   LOAD CERTIFICATES FROM BACKEND
========================================================= */

async function loadCertificates() {
    const grid = document.getElementById("credentialGrid");
    const emptyState = document.getElementById("credentialEmpty");

    if (!grid) return;

    if (!getAuthToken()) {
        grid.replaceChildren();

        if (emptyState) {
            emptyState.classList.add("visible");
        }

        showMessage(
            "certificateUploadMessage",
            "Please log in to view and upload certificates.",
            true
        );

        updateCredentialStats([]);
        return;
    }

    try {
        const result = await apiRequest("/my-certificates");

        const certificates = Array.isArray(result)
            ? result
            : (result.certificates || []);

        grid.replaceChildren();

        certificates.forEach(certificate => {
            grid.appendChild(createCertificateCard(certificate));
        });

        if (emptyState) {
            emptyState.classList.toggle(
                "visible",
                certificates.length === 0
            );
        }

        updateCredentialStats(certificates);
        applyCredentialFilters();

    } catch (error) {
        showMessage(
            "certificateUploadMessage",
            `Could not load certificates: ${error.message}`,
            true
        );
    }
}

/* =========================================================
   CREATE CERTIFICATE CARD
========================================================= */

function createCertificateCard(certificate) {
    const card = document.createElement("article");
    card.className = "credential-card";

    const certificateId =
        certificate.certificate_id ||
        certificate.id ||
        "";

    const filename =
        certificate.filename ||
        certificate.original_filename ||
        certificate.name ||
        "Certificate";

    const transactionHash =
        certificate.transaction_hash ||
        certificate.tx_hash ||
        "Not available";

    const verified = Boolean(
        certificate.blockchain_verified ??
        certificate.verified ??
        false
    );

    card.dataset.status = verified ? "verified" : "pending";
    card.dataset.title = filename.toLowerCase();

    const top = document.createElement("div");
    top.className = "credential-top";

    const icon = document.createElement("div");
    icon.className = "credential-logo blue";
    icon.innerHTML = '<i class="fa-solid fa-certificate"></i>';

    const badge = document.createElement("span");
    badge.className = verified ? "verified-badge" : "pending-badge";
    badge.textContent = verified ? "Verified" : "Pending";

    top.append(icon, badge);

    const body = document.createElement("div");
    body.className = "credential-body";

    const type = document.createElement("span");
    type.className = "credential-type";
    type.textContent = "UPLOADED CERTIFICATE";

    const title = document.createElement("h4");
    title.textContent = filename;

    const description = document.createElement("p");
    description.textContent = verified
        ? "Certificate has a matching blockchain verification record."
        : "Certificate uploaded. Verification status is pending.";

    const details = document.createElement("div");
    details.className = "credential-details";

    const issued = document.createElement("div");
    const issuedLabel = document.createElement("span");
    issuedLabel.textContent = "UPLOADED";

    const issuedValue = document.createElement("strong");
    issuedValue.textContent = certificate.created_at
        ? new Date(certificate.created_at).toLocaleDateString()
        : "Date unavailable";

    issued.append(issuedLabel, issuedValue);

    const status = document.createElement("div");
    const statusLabel = document.createElement("span");
    statusLabel.textContent = "STATUS";

    const statusValue = document.createElement("strong");
    statusValue.textContent = verified ? "Verified" : "Pending";

    status.append(statusLabel, statusValue);
    details.append(issued, status);

    const idBox = document.createElement("div");
    idBox.className = "credential-id";

    const idLabel = document.createElement("span");
    idLabel.textContent = "Certificate ID";

    const idValue = document.createElement("strong");
    idValue.textContent = certificateId || "Not available";

    idBox.append(idLabel, idValue);

    const transaction = document.createElement("p");
    transaction.textContent = `Transaction: ${transactionHash}`;

    const actions = document.createElement("div");
    actions.className = "credential-actions";

    const verifyButton = document.createElement("button");
    verifyButton.type = "button";
    verifyButton.className = "verify-credential";
    verifyButton.innerHTML =
        '<i class="fa-solid fa-shield-halved"></i> Verify';

    verifyButton.disabled = !certificateId;

    verifyButton.addEventListener("click", async () => {
        await verifyCertificate(certificateId, verifyButton);
    });

    actions.appendChild(verifyButton);

    body.append(type, title, description, details, idBox, transaction, actions);
    card.append(top, body);

    return card;
}

/* =========================================================
   VERIFY CERTIFICATE THROUGH BACKEND
========================================================= */

async function verifyCertificate(certificateId, button = null) {
    if (!certificateId) {
        showMessage(
            "quickVerificationMessage",
            "Certificate ID is missing.",
            true
        );
        return;
    }

    const originalText = button ? button.textContent : "";

    if (button) {
        button.disabled = true;
        button.textContent = "Checking...";
    }

    try {
        const result = await apiRequest(
            `/${encodeURIComponent(certificateId)}/verify`,
            { method: "POST" }
        );

        const verified = Boolean(
            result.blockchain_verified ??
            result.verified ??
            false
        );

        const message = verified
            ? "Certificate successfully verified against its blockchain record."
            : "Certificate verification failed.";

        showMessage(
            "quickVerificationMessage",
            message,
            !verified
        );

        if (button) {
            button.textContent = verified
                ? "Verified"
                : "Verification Failed";
        }

        await loadCertificates();

    } catch (error) {
        showMessage(
            "quickVerificationMessage",
            error.message,
            true
        );

        if (button) {
            button.textContent = "Retry Verification";
        }
    } finally {
        if (button && button.textContent !== "Verified") {
            button.disabled = false;
        }
    }
}

/* =========================================================
   QUICK VERIFICATION
========================================================= */

function initializeQuickVerification() {
    const input = document.getElementById("verificationInput");
    const button = document.getElementById("quickVerifyButton");

    if (!input || !button) return;

    async function performVerification() {
        const certificateId = input.value.trim();

        if (!certificateId) {
            showMessage(
                "quickVerificationMessage",
                "Please enter a certificate ID.",
                true
            );
            input.focus();
            return;
        }

        await verifyCertificate(certificateId, button);
    }

    button.addEventListener("click", performVerification);

    input.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            performVerification();
        }
    });
}

/* =========================================================
   FILTERS AND SEARCH
========================================================= */

function initializeCredentialFilters() {
    document.querySelectorAll(".credential-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".credential-tab")
                .forEach(item => item.classList.remove("active"));

            tab.classList.add("active");
            applyCredentialFilters();
        });
    });

    document.getElementById("credentialSearch")
        ?.addEventListener("input", applyCredentialFilters);
}

function applyCredentialFilters() {
    const activeTab = document.querySelector(".credential-tab.active");
    const searchInput = document.getElementById("credentialSearch");

    const selectedStatus = activeTab?.dataset.status || "all";
    const searchTerm = searchInput?.value.trim().toLowerCase() || "";

    const cards = document.querySelectorAll(".credential-card");
    const emptyState = document.getElementById("credentialEmpty");

    let visibleCount = 0;

    cards.forEach(card => {
        const status = card.dataset.status || "";
        const title = card.dataset.title || card.textContent.toLowerCase();

        const matchesStatus =
            selectedStatus === "all" || status === selectedStatus;

        const matchesSearch = title.includes(searchTerm);

        const visible = matchesStatus && matchesSearch;

        card.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    if (emptyState) {
        emptyState.classList.toggle("visible", visibleCount === 0);
    }

    const countElement = document.getElementById("credentialCount");

    if (countElement) {
        countElement.textContent =
            `${visibleCount} credential${visibleCount === 1 ? "" : "s"}`;
    }
}

/* =========================================================
   UPDATE STATS
========================================================= */

function updateCredentialStats(certificates) {
    const total = certificates.length;

    const verified = certificates.filter(cert =>
        Boolean(cert.blockchain_verified ?? cert.verified ?? false)
    ).length;

    const pending = total - verified;

    const onChain = certificates.filter(cert =>
        Boolean(cert.transaction_hash || cert.tx_hash)
    ).length;

    setText("verifiedCount", verified);
    setText("onChainCount", onChain);
    setText("storedCount", total);
    setText("pendingCount", pending);
    setText("storageCount", total);

    setText(
        "storagePercentage",
        total > 0 ? "100%" : "0%"
    );

    const bar = document.getElementById("storageBar");

    if (bar) {
        bar.style.width = total > 0 ? "100%" : "0%";
    }

    setText(
        "credentialCount",
        `${total} credential${total === 1 ? "" : "s"}`
    );
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = String(value);
    }
}

/* =========================================================
   HERO VERIFY BUTTON
========================================================= */

function initializeHeroVerification() {
    const button = document.getElementById("verifyCredentialButton");
    const input = document.getElementById("verificationInput");

    button?.addEventListener("click", () => {
        input?.focus();
        input?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}

/* =========================================================
   SHARE PROFILE
========================================================= */

function initializeSharing() {
    const button = document.getElementById("shareProfileButton");

    button?.addEventListener("click", async () => {
        const shareData = {
            title: "DevRecruit Verified Profile",
            text: "View my developer credentials on DevRecruit AI.",
            url: window.location.href
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(window.location.href);
                alert("Profile link copied.");
            } else {
                alert("Sharing is not supported in this browser.");
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                alert("Unable to share the profile.");
            }
        }
    });
}

/* =========================================================
   AI ADVISOR
========================================================= */

function initializeCredentialAdvisor() {
    const button = document.getElementById("credentialAdvisorButton");

    button?.addEventListener("click", () => {
        alert(
            "Add relevant cloud, system design and technical certificates to strengthen your developer profile."
        );
    });
}

/* =========================================================
   LOGOUT
========================================================= */

function initializeLogout() {
    const button = document.getElementById("logoutButton");

    button?.addEventListener("click", () => {
        if (!confirm("Are you sure you want to sign out?")) return;

        sessionStorage.removeItem("devrecruit_candidate_token");
        sessionStorage.removeItem("access_token");

        localStorage.removeItem("devrecruit_candidate_token");
        localStorage.removeItem("access_token");
        localStorage.removeItem("token");

        window.location.href =
            "../../auth/role-selection/index.html";
    });
}