const STORAGE_KEY = "jtracker-data-v1";

const sourceLabels = {
  linkedin: "LinkedIn",
  seek: "Seek",
  indeed: "Indeed",
};

let activeSource = "linkedin";
let appState = loadState();

const tabs = document.querySelectorAll(".tab");
const activeSourceTitle = document.getElementById("active-source-title");
const tableSourceName = document.getElementById("table-source-name");
const connectSourceBtn = document.getElementById("connect-source-btn");
const connectionStatus = document.getElementById("connection-status");
const jobForm = document.getElementById("job-form");
const jobsTableBody = document.getElementById("jobs-table-body");
const appliedCount = document.getElementById("applied-count");
const interviewingCount = document.getElementById("interviewing-count");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeSource = tab.dataset.tab;
    render();
  });
});

connectSourceBtn.addEventListener("click", () => {
  const isConnected = appState.connectedSources[activeSource];
  appState.connectedSources[activeSource] = !isConnected;
  saveState();
  render();
});

jobForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(jobForm);
  const jobName = (formData.get("jobName") || "").toString().trim();
  const jobType = (formData.get("jobType") || "").toString().trim();
  const salary = (formData.get("salary") || "").toString().trim();
  const status = (formData.get("status") || "").toString().trim();

  if (!jobName || !jobType || !salary || !status) {
    return;
  }

  appState.jobs.push({
    id: crypto.randomUUID(),
    source: activeSource,
    jobName,
    jobType,
    salary,
    status,
    createdAt: Date.now(),
  });

  jobForm.reset();
  saveState();
  render();
});

render();

function render() {
  tabs.forEach((tab) => {
    const isActive = tab.dataset.tab === activeSource;
    tab.classList.toggle("is-active", isActive);
  });

  const sourceName = sourceLabels[activeSource];
  const isConnected = appState.connectedSources[activeSource];
  activeSourceTitle.textContent = sourceName;
  tableSourceName.textContent = sourceName;

  connectSourceBtn.textContent = isConnected
    ? `Disconnect ${sourceName} Account`
    : `Connect ${sourceName} Account`;
  connectionStatus.textContent = isConnected ? "Connected" : "Not connected";

  const jobsForSource = appState.jobs
    .filter((job) => job.source === activeSource)
    .sort((a, b) => b.createdAt - a.createdAt);

  const appliedJobs = jobsForSource.filter((job) => job.status === "Applied").length;
  const interviewingJobs = jobsForSource.filter((job) => job.status === "Interviewing").length;

  appliedCount.textContent = `Applied: ${appliedJobs}`;
  interviewingCount.textContent = `Interviewing: ${interviewingJobs}`;

  if (jobsForSource.length === 0) {
    jobsTableBody.innerHTML =
      '<tr><td colspan="4" class="empty-state">No jobs added yet for this source.</td></tr>';
    return;
  }

  jobsTableBody.innerHTML = jobsForSource
    .map((job) => {
      const statusClass = job.status === "Interviewing" ? "status-interviewing" : "status-applied";
      return `
        <tr>
          <td>${escapeHtml(job.jobName)}</td>
          <td>${escapeHtml(job.jobType)}</td>
          <td>${escapeHtml(job.salary)}</td>
          <td class="${statusClass}">${escapeHtml(job.status)}</td>
        </tr>
      `;
    })
    .join("");
}

function loadState() {
  const emptyState = {
    connectedSources: {
      linkedin: false,
      seek: false,
      indeed: false,
    },
    jobs: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyState;
    }

    const parsed = JSON.parse(raw);
    return {
      connectedSources: {
        linkedin: Boolean(parsed?.connectedSources?.linkedin),
        seek: Boolean(parsed?.connectedSources?.seek),
        indeed: Boolean(parsed?.connectedSources?.indeed),
      },
      jobs: Array.isArray(parsed?.jobs) ? parsed.jobs : [],
    };
  } catch (_error) {
    return emptyState;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
