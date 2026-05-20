param()

# DocTrack Comprehensive Test Suite
# Tests all major functionality of the enhanced system

$baseUrl = "http://localhost:8000"
$testResults = @()

# Color output helper
function Write-Test {
    param([string]$name, [bool]$passed, [string]$details = "")
    $status = if ($passed) { "[PASS]" } else { "[FAIL]" }
    $color = if ($passed) { "Green" } else { "Red" }
    Write-Host "$status - $name" -ForegroundColor $color
    if ($details) { Write-Host "  -> $details" -ForegroundColor Gray }
    $testResults += @{Name = $name; Passed = $passed; Details = $details}
}

# ====================================================
# TEST 1: Server Health Check
# ====================================================
Write-Host "`n=== TEST 1: Server Health Check ===" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/frontend/index.html" -Method Get -ErrorAction Stop
    Write-Test "Server Responding" ($response.StatusCode -eq 200) "Status: $($response.StatusCode)"
} catch {
    Write-Test "Server Responding" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 2: Login Functionality
# ====================================================
Write-Host "`n=== TEST 2: Login Functionality ===" -ForegroundColor Cyan

# Valid login
try {
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -ErrorAction Stop
    
    $loginResponse = $response.Content | ConvertFrom-Json
    $validLogin = $response.StatusCode -eq 200 -and $loginResponse.success -eq $true
    Write-Test "Valid Login" $validLogin "Username: admin"
    
    # Store session cookie for subsequent tests
    $sessionCookie = $response.Headers['Set-Cookie']
} catch {
    Write-Test "Valid Login" $false "Error: $($_.Exception.Message)"
}

# Invalid login
try {
    $loginData = @{
        username = "admin"
        password = "wrongpassword"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -ErrorAction Stop
    
    Write-Test "Invalid Login Rejected" $false "Should have failed"
} catch {
    $errorResponse = $_.Exception.Response.StatusCode
    Write-Test "Invalid Login Rejected" ($errorResponse -eq 401 -or $errorResponse -eq 400) "Correctly rejected: $errorResponse"
}

# ====================================================
# TEST 3: Session Management
# ====================================================
Write-Host "`n=== TEST 3: Session Management ===" -ForegroundColor Cyan

# Login first
try {
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $response = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # Check current session
    $meResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/me" `
        -Method Get `
        -WebSession $webSession `
        -ErrorAction Stop
    
    $meData = $meResponse.Content | ConvertFrom-Json
    $sessionValid = $meData.authenticated -eq $true -and $meData.username -eq "admin"
    Write-Test "Session Check (/auth/me)" $sessionValid "User: $($meData.username)"
    
} catch {
    Write-Test "Session Check (/auth/me)" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 4: Protected Routes Without Auth
# ====================================================
Write-Host "`n=== TEST 4: Protected Routes Without Auth ===" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/documents" `
        -Method Get `
        -ErrorAction Stop
    Write-Test "Protected Route Blocked" $false "Should have been rejected"
} catch {
    $errorResponse = $_.Exception.Response.StatusCode
    Write-Test "Protected Route Blocked" ($errorResponse -eq 401) "Correctly rejected: $errorResponse"
}

# ====================================================
# TEST 5: Document Operations
# ====================================================
Write-Host "`n=== TEST 5: Document Operations ===" -ForegroundColor Cyan

try {
    # Create session
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # List documents
    $listResp = Invoke-WebRequest -Uri "$baseUrl/api/documents" `
        -Method Get `
        -WebSession $webSession `
        -ErrorAction Stop
    
    $docs = $listResp.Content | ConvertFrom-Json
    Write-Test "List Documents" ($listResp.StatusCode -eq 200) "Found: $($docs.Count) documents"
    
    # If documents exist, try to get one
    if ($docs.Count -gt 0) {
        $docId = $docs[0].id
        $docResp = Invoke-WebRequest -Uri "$baseUrl/api/document/$docId" `
            -Method Get `
            -WebSession $webSession `
            -ErrorAction Stop
        
        $docDetail = $docResp.Content | ConvertFrom-Json
        Write-Test "Get Document Detail" ($docResp.StatusCode -eq 200) "ID: $docId"
    }
    
} catch {
    Write-Test "Document Operations" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 6: Logout Functionality
# ====================================================
Write-Host "`n=== TEST 6: Logout Functionality ===" -ForegroundColor Cyan

try {
    # Create session and login
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # Logout
    $logoutResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/logout" `
        -Method Post `
        -WebSession $webSession `
        -ErrorAction Stop
    
    Write-Test "Logout Success" ($logoutResp.StatusCode -eq 200) "Session cleared"
    
    # Verify session is cleared
    try {
        $meResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/me" `
            -Method Get `
            -WebSession $webSession `
            -ErrorAction Stop
        Write-Test "Session Cleared After Logout" $false "Should have been rejected"
    } catch {
        Write-Test "Session Cleared After Logout" ($true) "Correctly rejected"
    }
    
} catch {
    Write-Test "Logout Functionality" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 7: Filter Endpoint
# ====================================================
Write-Host "`n=== TEST 7: Filter Endpoint ===" -ForegroundColor Cyan

try {
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # Test with no filters
    $filterResp = Invoke-WebRequest -Uri "$baseUrl/api/documents" `
        -Method Get `
        -WebSession $webSession `
        -ErrorAction Stop
    
    Write-Test "Filter Endpoint (no params)" ($filterResp.StatusCode -eq 200) "Response received"
    
    # Test with search filter
    $filterResp2 = Invoke-WebRequest -Uri "$baseUrl/api/documents?search=test" `
        -Method Get `
        -WebSession $webSession `
        -ErrorAction Stop
    
    Write-Test "Filter Endpoint (with search)" ($filterResp2.StatusCode -eq 200) "Response received"
    
} catch {
    Write-Test "Filter Endpoint" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# Summary Report
# ====================================================
Write-Host "`n" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "      TEST SUMMARY REPORT              " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$passCount = ($testResults | Where-Object { $_.Passed -eq $true } | Measure-Object).Count
$failCount = ($testResults | Where-Object { $_.Passed -eq $false } | Measure-Object).Count
$totalCount = $testResults.Count

Write-Host "Total Tests: $totalCount"
Write-Host "Passed: $passCount" -ForegroundColor Green
Write-Host "Failed: $failCount" -ForegroundColor $(if ($failCount -eq 0) { "Green" } else { "Red" })
Write-Host "Pass Rate: $(([math]::Round(($passCount / $totalCount) * 100, 2)))%"

if ($failCount -eq 0) {
    Write-Host "`n[SUCCESS] ALL TESTS PASSED!" -ForegroundColor Green
} else {
    Write-Host "`n[FAILURE] SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "`nFailed Tests:" -ForegroundColor Red
    $testResults | Where-Object { $_.Passed -eq $false } | ForEach-Object {
        Write-Host "  - $($_.Name): $($_.Details)" -ForegroundColor Red
    }
}
