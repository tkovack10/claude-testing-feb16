#!/usr/bin/env node
// ==========================================
//   Pull Open Jobs from AccuLynx API v2
//   USA Roof Masters
// ==========================================

const API_KEY = "MzcwYmZhM2MtYWZkMi00Yjg4LTkzY2UtMzUyYzA4ZWE4OGFkYTBhNmM2ZDYtOTIxZi00ODRlLWI5MDItNDczOGZiNTU2ODk5";
const BASE_URL = "https://api.acculynx.com/api/v2";

async function fetchJobs(page = 1, pageSize = 100) {
  const url = `${BASE_URL}/jobs?page=${page}&pageSize=${pageSize}`;
  const res = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Accept": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return res.json();
}

async function fetchAllJobs() {
  let allJobs = [];
  let page = 1;
  const pageSize = 100;

  while (true) {
    const data = await fetchJobs(page, pageSize);
    const jobs = data.results || data;

    if (!Array.isArray(jobs) || jobs.length === 0) break;

    allJobs = allJobs.concat(jobs);

    // If fewer results than pageSize, we've reached the last page
    if (jobs.length < pageSize) break;
    page++;
  }

  return allJobs;
}

function printJobSummary(jobs) {
  console.log("==========================================");
  console.log("  Open Jobs — USA Roof Masters");
  console.log(`  Total: ${jobs.length} jobs`);
  console.log("==========================================\n");

  if (jobs.length === 0) {
    console.log("  No open jobs found.\n");
    return;
  }

  jobs.forEach((job, i) => {
    const num = job.jobNumber || job.id || "N/A";
    const name = job.customerName || job.contactName ||
                 (job.contact ? `${job.contact.firstName || ""} ${job.contact.lastName || ""}`.trim() : "N/A");
    const address = job.streetAddress ||
                    (job.location ? job.location.address : null) ||
                    job.address || "N/A";
    const milestone = job.currentMilestone || job.milestone || job.status || "N/A";
    const trade = job.tradeType || job.workType || "";

    console.log(`  ${i + 1}. Job #${num}`);
    console.log(`     Customer:  ${name}`);
    console.log(`     Address:   ${address}`);
    console.log(`     Status:    ${milestone}`);
    if (trade) console.log(`     Trade:     ${trade}`);
    console.log("");
  });
}

async function main() {
  console.log("\nFetching open jobs from AccuLynx...\n");

  try {
    const jobs = await fetchAllJobs();

    // Save raw JSON
    const fs = require("fs");
    fs.writeFileSync("acculynx-jobs.json", JSON.stringify(jobs, null, 2));
    console.log(`Saved raw JSON to acculynx-jobs.json\n`);

    printJobSummary(jobs);
  } catch (err) {
    console.error("Failed to fetch jobs:", err.message);
    process.exit(1);
  }
}

main();
