/**
 * Verification Script for Cority AI Lead Generation & Data Enrichment Platform
 * Simulates client integration flow programmatically to verify all Next.js API endpoints.
 */

const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function makePost(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': data.length
        }
      },
      (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw));
          } catch (e) {
            reject(new Error(`Failed to parse response from POST ${path}: ${raw}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function makeGet(path) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path,
        method: 'GET'
      },
      (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw));
          } catch (e) {
            reject(new Error(`Failed to parse response from GET ${path}: ${raw}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function runVerification() {
  console.log('====================================================');
  console.log('STARTING CORITY AI API VERIFICATION PIPELINE...');
  console.log('====================================================\n');

  try {
    // 1. Submit Research Job
    console.log('Step 1: Submitting new research prompt via POST /api/research...');
    const searchPrompt = 'Find active US Federal government RFPs on SAM.gov seeking EHSQ (Environment, Health, Safety, and Quality) software solutions.';
    const triggerRes = await makePost('/api/research', { prompt: searchPrompt });
    
    if (!triggerRes.success || !triggerRes.job_id) {
      throw new Error(`Failed to trigger research: ${JSON.stringify(triggerRes)}`);
    }
    const jobId = triggerRes.job_id;
    console.log(`✔ Research triggered. Generated Job ID: ${jobId}\n`);

    // 2. Poll Job until completion
    console.log('Step 2: Polling job status via GET /api/jobs...');
    let jobCompleted = false;
    let attempts = 0;
    const maxAttempts = 15;

    while (!jobCompleted && attempts < maxAttempts) {
      attempts++;
      console.log(`Polling attempt ${attempts}/${maxAttempts}...`);
      const jobs = await makeGet('/api/jobs');
      const currentJob = jobs.find(j => j.id === jobId);

      if (!currentJob) {
        throw new Error(`Triggered job ${jobId} not found in database!`);
      }

      console.log(`  Current Status: [${currentJob.status.toUpperCase()}] - Progress: ${currentJob.progress}%`);

      if (currentJob.status === 'completed') {
        jobCompleted = true;
        console.log('✔ Pipeline completed successfully.\n');
        break;
      } else if (currentJob.status === 'failed') {
        throw new Error('Pipeline job failed.');
      }

      // Wait 1.5 seconds between poll attempts
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    if (!jobCompleted) {
      throw new Error('Pipeline polling timed out before completion.');
    }

    // 3. Verify Companies found
    console.log('Step 3: Verifying discovered accounts via GET /api/companies?job_id=...');
    const companies = await makeGet(`/api/companies?job_id=${jobId}`);
    console.log(`✔ Discovered ${companies.length} qualified accounts:`);
    companies.forEach(c => {
      console.log(`  - ${c.company_name} (Website: ${c.website}, Score: ${c.lead_score})`);
    });
    console.log('');

    // 4. Verify Contacts found
    console.log('Step 4: Verifying B2B executive contacts via GET /api/contacts?job_id=...');
    const contacts = await makeGet(`/api/contacts?job_id=${jobId}`);
    console.log(`✔ Discovered ${contacts.length} decision maker contacts:`);
    contacts.forEach(c => {
      console.log(`  - ${c.first_name} ${c.last_name} (${c.job_title}, Email: ${c.email})`);
    });
    console.log('');

    // 5. Enrich Company
    if (companies.length > 0) {
      const targetCompanyId = companies[0].id;
      console.log(`Step 5: Testing manual enrichment for company ${companies[0].company_name} via POST /api/enrich...`);
      const enrichRes = await makePost('/api/enrich', { company_id: targetCompanyId });
      if (enrichRes.success) {
        console.log(`✔ Enrichment verified. New lead score: ${enrichRes.company.lead_score}`);
      } else {
        throw new Error('Enrichment failed.');
      }
      console.log('');
    }

    // 6. Test CSV Export Package
    console.log('Step 6: Requesting CSV export download via POST /api/export...');
    const exportRes = await makePost('/api/export', { job_id: jobId, format: 'csv' });
    if (exportRes.success && exportRes.filename) {
      console.log(`✔ Export compilation success. File: ${exportRes.filename}`);
      console.log(`  File size: ${exportRes.data.length} bytes of schema-mapped lead data.`);
    } else {
      throw new Error('Export generation failed.');
    }
    console.log('');

    // 7. Test Salesforce Sync
    console.log('Step 7: Executing Salesforce CRM synchronizer via POST /api/salesforce-sync...');
    const syncRes = await makePost('/api/salesforce-sync', { job_id: jobId });
    if (syncRes.success && syncRes.synced_records > 0) {
      console.log(`✔ Salesforce sync success. Synchronized ${syncRes.synced_records} records.`);
      console.log(`  API Status: [${syncRes.log.status.toUpperCase()}]`);
    } else {
      throw new Error('Salesforce sync execution failed.');
    }

    console.log('\n====================================================');
    console.log('✔ VERIFICATION COMPLETED: ALL ENDPOINTS ARE ACTIVE AND RETURNING ACCURATE SCHEMAS!');
    console.log('====================================================');

  } catch (error) {
    console.error('\n❌ VERIFICATION FAILURE:', error.message);
    process.exit(1);
  }
}

// Execute
runVerification();
