const http = require('http');

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8000,
      path: path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Archive Feature API Tests\n');
  console.log('=' .repeat(60));

  try {
    // Test 1: Active Documents
    console.log('\n✅ Test 1: GET /api/documents (Active Documents)');
    const activeRes = await makeRequest('/api/documents');
    const activeCount = Array.isArray(activeRes.data) ? activeRes.data.length : 0;
    console.log(`Status: ${activeRes.status}`);
    console.log(`Documents: ${activeCount}`);
    if (activeRes.data.length > 0) {
      console.log(`Sample: ${activeRes.data[0].docId} - ${activeRes.data[0].filename}`);
    }

    // Test 2: Archived Documents
    console.log('\n✅ Test 2: GET /api/documents/archived (Archived Documents)');
    const archivedRes = await makeRequest('/api/documents/archived');
    const archivedCount = Array.isArray(archivedRes.data) ? archivedRes.data.length : 0;
    console.log(`Status: ${archivedRes.status}`);
    console.log(`Documents: ${archivedCount}`);
    if (archivedRes.data.length > 0) {
      console.log(`Sample: ${archivedRes.data[0].docId} - ${archivedRes.data[0].filename}`);
    }

    // Test 3: Get Single Document
    console.log('\n✅ Test 3: GET /api/documents/DOC_000001 (Single Document)');
    const singleRes = await makeRequest('/api/documents/DOC_000001');
    console.log(`Status: ${singleRes.status}`);
    if (singleRes.data && singleRes.data.docId) {
      console.log(`Document: ${singleRes.data.docId} - ${singleRes.data.filename}`);
      console.log(`Archived: ${singleRes.data.isArchived}`);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 Summary:');
    console.log(`  Active Documents: ${activeCount}`);
    console.log(`  Archived Documents: ${archivedCount}`);
    console.log(`  Total: ${activeCount + archivedCount}`);
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

runTests();
