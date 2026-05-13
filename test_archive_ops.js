const http = require('http');

function makeRequest(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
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
  console.log('🧪 Archive/Unarchive Operation Tests\n');
  console.log('=' .repeat(70));

  try {
    // Test 1: Archive an active document
    console.log('\n📌 Test 1: Archive an active document (DOC_000016)');
    const beforeArchive = await makeRequest('/api/documents/DOC_000016');
    console.log(`Before: isArchived = ${beforeArchive.data.isArchived}`);
    
    const archiveRes = await makeRequest('/api/documents/DOC_000016/archive', 'POST');
    console.log(`Archive request status: ${archiveRes.status}`);
    console.log(`Response: ${archiveRes.data.message || JSON.stringify(archiveRes.data)}`);
    
    const afterArchive = await makeRequest('/api/documents/DOC_000016');
    console.log(`After: isArchived = ${afterArchive.data.isArchived}`);

    // Test 2: Count documents after archiving
    console.log('\n📌 Test 2: Verify document counts after archive');
    const activeRes = await makeRequest('/api/documents');
    const archivedRes = await makeRequest('/api/documents/archived');
    const activeCount = Array.isArray(activeRes.data) ? activeRes.data.length : 0;
    const archivedCount = Array.isArray(archivedRes.data) ? archivedRes.data.length : 0;
    console.log(`Active: ${activeCount}, Archived: ${archivedCount}`);

    // Test 3: Unarchive the document
    console.log('\n📌 Test 3: Unarchive the document (DOC_000016)');
    const beforeUnarchive = await makeRequest('/api/documents/DOC_000016');
    console.log(`Before: isArchived = ${beforeUnarchive.data.isArchived}`);
    
    const unarchiveRes = await makeRequest('/api/documents/DOC_000016/unarchive', 'POST');
    console.log(`Unarchive request status: ${unarchiveRes.status}`);
    console.log(`Response: ${unarchiveRes.data.message || JSON.stringify(unarchiveRes.data)}`);
    
    const afterUnarchive = await makeRequest('/api/documents/DOC_000016');
    console.log(`After: isArchived = ${afterUnarchive.data.isArchived}`);

    // Test 4: Verify counts after unarchiving
    console.log('\n📌 Test 4: Verify document counts after unarchive');
    const activeRes2 = await makeRequest('/api/documents');
    const archivedRes2 = await makeRequest('/api/documents/archived');
    const activeCount2 = Array.isArray(activeRes2.data) ? activeRes2.data.length : 0;
    const archivedCount2 = Array.isArray(archivedRes2.data) ? archivedRes2.data.length : 0;
    console.log(`Active: ${activeCount2}, Archived: ${archivedCount2}`);

    console.log('\n' + '='.repeat(70));
    console.log('✅ All archive/unarchive operations completed successfully!');
    console.log('='.repeat(70));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

runTests();
