
// ======================================
// APPLYTRACK - JOB APPLICATION TRACKER
// ======================================

// Load saved applications
let applications = [];

try {
    const savedApplications = localStorage.getItem("applications");
    const parsedApplications = JSON.parse(savedApplications);

    if (Array.isArray(parsedApplications)) {
        applications = parsedApplications;
    }
} catch (error) {
    console.error("Could not load saved applications:", error);
}

let editingId = null;

// HTML elements
const jobForm = document.getElementById("job-form");
const applicationList = document.getElementById("application-list");
const searchInput = document.getElementById("search");
const statusFilter = document.getElementById("filter-status");
const dateSort = document.getElementById("sort-date");


// ======================================
// SAVE APPLICATIONS
// ======================================

function saveApplications() {
    localStorage.setItem("applications", JSON.stringify(applications));
}


// ======================================
// ADD OR UPDATE APPLICATION
// ======================================

jobForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const company = document.getElementById("company").value.trim();
    const role = document.getElementById("role").value.trim();
    const date = document.getElementById("date").value;
    const status = document.getElementById("status").value;

    if (!company || !role || !date) {
        alert("Please fill in all fields.");
        return;
    }

    if (editingId !== null) {

        const application = applications.find(function(item) {
            return item.id === editingId;
        });

        if (application) {
            application.company = company;
            application.role = role;
            application.date = date;
            application.status = status;
        }

        editingId = null;

    } else {

        const application = {
            id: Date.now(),
            company: company,
            role: role,
            date: date,
            status: status
        };

        applications.push(application);
    }

    saveApplications();

    jobForm.reset();

    document.querySelector("#job-form button").textContent =
        "Add Application";

    displayApplications();
});


// ======================================
// DISPLAY APPLICATIONS
// ======================================

function displayApplications() {

    applicationList.replaceChildren();

    const searchText = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;
    const sortOrder = dateSort.value;

    let filteredApplications = applications.filter(function(application) {

        const matchesSearch =
            application.company.toLowerCase().includes(searchText) ||
            application.role.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            application.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // Sort by application date
    filteredApplications.sort(function(a, b) {
        if (sortOrder === "newest") {
            return new Date(b.date) - new Date(a.date);
        }

        return new Date(a.date) - new Date(b.date);
    });

    // Empty states
    if (filteredApplications.length === 0) {

        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-state";

        const heading = document.createElement("h3");
        const message = document.createElement("p");

        if (applications.length === 0) {
            heading.textContent = "No applications yet!";
            message.textContent =
                "Add your first job application to get started.";
        } else {
            heading.textContent = "No matching applications found";
            message.textContent =
                "Try changing your search or filter.";
        }

        emptyMessage.appendChild(heading);
        emptyMessage.appendChild(message);
        applicationList.appendChild(emptyMessage);
    }

    // Create application cards
    filteredApplications.forEach(function(application) {

        const card = document.createElement("div");

        const companyName = document.createElement("h3");
        companyName.textContent = application.company;

        const role = document.createElement("p");
        role.textContent = "Role: " + application.role;

        const date = document.createElement("p");
        date.textContent = "Date: " + application.date;

        const status = document.createElement("span");
        status.className =
            "status-badge " + application.status.toLowerCase();
        status.textContent = application.status;

        const statusContainer = document.createElement("p");
        statusContainer.textContent = "Status: ";
        statusContainer.appendChild(status);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editApplication(application.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteApplication(application.id);
        });

        card.appendChild(companyName);
        card.appendChild(role);
        card.appendChild(date);
        card.appendChild(statusContainer);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        applicationList.appendChild(card);
    });

    updateStatistics();
}


// ======================================
// EDIT APPLICATION
// ======================================

function editApplication(id) {

    const application = applications.find(function(item) {
        return item.id === id;
    });

    if (application) {

        document.getElementById("company").value = application.company;
        document.getElementById("role").value = application.role;
        document.getElementById("date").value = application.date;
        document.getElementById("status").value = application.status;

        editingId = id;

        document.querySelector("#job-form button").textContent =
            "Update Application";

        document.getElementById("application-form").scrollIntoView({
            behavior: "smooth"
        });
    }
}


// ======================================
// DELETE APPLICATION
// ======================================

function deleteApplication(id) {

    applications = applications.filter(function(application) {
        return application.id !== id;
    });

    if (editingId === id) {
        editingId = null;
        jobForm.reset();

        document.querySelector("#job-form button").textContent =
            "Add Application";
    }

    saveApplications();
    displayApplications();
}


// ======================================
// UPDATE DASHBOARD STATISTICS
// ======================================

function updateStatistics() {

    document.getElementById("total-count").textContent =
        "Total Applications: " + applications.length;

    document.getElementById("applied-count").textContent =
        "Applied: " +
        applications.filter(a => a.status === "Applied").length;

    document.getElementById("interview-count").textContent =
        "Interviews: " +
        applications.filter(a => a.status === "Interview").length;

    document.getElementById("offer-count").textContent =
        "Offers: " +
        applications.filter(a => a.status === "Offer").length;

    document.getElementById("rejected-count").textContent =
        "Rejected: " +
        applications.filter(a => a.status === "Rejected").length;
}


// ======================================
// SEARCH, FILTER AND SORT
// ======================================

searchInput.addEventListener("input", displayApplications);

statusFilter.addEventListener("change", displayApplications);

dateSort.addEventListener("change", displayApplications);


// ======================================
// INITIALIZE APPLICATION
// ======================================

displayApplications();
