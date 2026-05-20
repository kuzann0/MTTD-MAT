param()

# DocTrack Comprehensive Test Suite - Using Existing API Endpoints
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
    Write-Test "Frontend Accessible" ($response.Content.Length -gt 1000) "Size: $($response.Content.Length) bytes"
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
    
    $response = Invoke-WebRequest -Uri "$baseUrl/backend/api/login.php" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -ErrorAction Stop
    
    $loginResponse = $response.Content | ConvertFrom-Json
    $validLogin = $response.StatusCode -eq 200 -and $loginResponse.ok -eq $true
    Write-Test "Valid Login" $validLogin "User: admin, ID: $($loginResponse.user.id)"
    
    if ($validLogin) {
        $global:adminSession = $response.Headers.'Set-Cookie'
    }
} catch {
    Write-Test "Valid Login" $false "Error: $($_.Exception.Message)"
}

# Invalid login test
try {
    $invalidLoginData = @{
        username = "admin"
        password = "wrongpassword"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$baseUrl/backend/api/login.php" `
        -Method Post `
        -ContentType "application/json" `
        -Body $invalidLoginData `
        -ErrorAction SilentlyContinue
    
    $invalidLogin = -not ($response -and $response.StatusCode -eq 200)
    Write-Test "Invalid Login Rejected" $invalidLogin "Correctly rejected invalid credentials"
} catch {
    Write-Test "Invalid Login Rejected" $true "Correctly threw error for invalid login"
}

# ====================================================
# TEST 3: Session Management
# ====================================================
Write-Host "`n=== TEST 3: Session Management ===" -ForegroundColor Cyan

try {
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    
    # Login to create session
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/backend/api/login.php" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # Check session
    $sessionResp = Invoke-WebRequest -Uri "$baseUrl/backend/api/check_session.php" `
        -Method Get `
        -WebSession $webSession `
        -ErrorAction Stop
    
    $sessionData = $sessionResp.Content | ConvertFrom-Json
    $sessionValid = $sessionData.loggedIn -eq $true
    Write-Test "Session Check (check_session.php)" $sessionValid "User: $($sessionData.user.username)"
    
} catch {
    Write-Test "Session Check (check_session.php)" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 4: Frontend Loading
# ====================================================
Write-Host "`n=== TEST 4: Frontend Loading ===" -ForegroundColor Cyan

try {
    $indexResp = Invoke-WebRequest -Uri "$baseUrl/frontend/index.html" -Method Get -ErrorAction Stop
    Write-Test "Index.html Loads" ($indexResp.StatusCode -eq 200) "HTML content received"
    
    $loginHtmlResp = Invoke-WebRequest -Uri "$baseUrl/frontend/login.html" -Method Get -ErrorAction Stop
    Write-Test "Login.html Loads" ($loginHtmlResp.StatusCode -eq 200) "Login page accessible"
    
    $sessionJsResp = Invoke-WebRequest -Uri "$baseUrl/frontend/session.js" -Method Get -ErrorAction Stop
    Write-Test "Session.js Loads" ($sessionJsResp.StatusCode -eq 200) "JavaScript file accessible"
} catch {
    Write-Test "Frontend Files" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 5: Logout Functionality
# ====================================================
Write-Host "`n=== TEST 5: Logout Functionality ===" -ForegroundColor Cyan

try {
    $webSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    
    # Login
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/backend/api/login.php" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -WebSession $webSession `
        -ErrorAction Stop
    
    # Logout
    $logoutResp = Invoke-WebRequest -Uri "$baseUrl/backend/api/logout.php" `
        -Method Post `
        -WebSession $webSession `
        -ErrorAction Stop
    
    $logoutData = $logoutResp.Content | ConvertFrom-Json
    Write-Test "Logout Success" ($logoutData.success -eq $true) "Session cleared"
    
} catch {
    Write-Test "Logout Functionality" $false "Error: $($_.Exception.Message)"
}

# ====================================================
# TEST 6: Static Files
# ====================================================
Write-Host "`n=== TEST 6: Static Files ===" -ForegroundColor Cyan

$staticFiles = @(
    @{path = "/frontend/index.html"; name = "Dashboard HTML"},
    @{path = "/frontend/login.html"; name = "Login HTML"},
    @{path = "/frontend/session.js"; name = "Session JS"},
    @{path = "/backend/api/login.php"; name = "Login Endpoint"},
    @{path = "/backend/api/logout.php"; name = "Logout Endpoint"},
    @{path = "/backend/api/check_session.php"; name = "Session Check Endpoint"}
)

foreach ($file in $staticFiles) {
    try {
        $resp = Invoke-WebRequest -Uri "$baseUrl$($file.path)" -Method Get -ErrorAction Stop
        Write-Test "Static: $($file.name)" ($resp.StatusCode -eq 200) "Accessible"
    } catch {
        Write-Test "Static: $($file.name)" $false "Not found or error"
    }
}

# ====================================================
# TEST 7: API Response Format
# ====================================================
Write-Host "`n=== TEST 7: API Response Format ===" -ForegroundColor Cyan

try {
    $loginData = @{
        username = "admin"
        password = "password"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "$baseUrl/backend/api/login.php" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginData `
        -ErrorAction Stop
    
    $data = $response.Content | ConvertFrom-Json
    
    $hasOkField = $null -ne $data.ok
    $hasUserField = $null -ne $data.user
    $hasMessageField = $null -ne $data.message
    
    Write-Test "API has 'ok' field" $hasOkField "Response structure correct"
    Write-Test "API has 'user' field" $hasUserField "User data included"
    Write-Test "API has 'message' field" $hasMessageField "Message included"
    
    # Check user object fields
    $user = $data.user
    Write-Test "User has 'username'" ($null -ne $user.username) "Value: $($user.username)"
    Write-Test "User has 'id'" ($null -ne $user.id) "Value: $($user.id)"
    Write-Test "User has 'role'" ($null -ne $user.role) "Value: $($user.role)"
    
} catch {
    Write-Test "API Response Format" $false "Error: $($_.Exception.Message)"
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

if ($totalCount -gt 0) {
    $passRate = [math]::Round(($passCount / $totalCount) * 100, 2)
    Write-Host "Pass Rate: $passRate%"
}

if ($failCount -eq 0) {
    Write-Host "`n[SUCCESS] ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "`nThe enhanced DocTrack system is fully operational:" -ForegroundColor Green
    Write-Host "  - Server responding correctly" -ForegroundColor Green
    Write-Host "  - Authentication working" -ForegroundColor Green
    Write-Host "  - Session management operational" -ForegroundColor Green
    Write-Host "  - All endpoints accessible" -ForegroundColor Green
} else {
    Write-Host "`n[FAILURE] SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "`nFailed Tests:" -ForegroundColor Red
    $testResults | Where-Object { $_.Passed -eq $false } | ForEach-Object {
        Write-Host "  - $($_.Name): $($_.Details)" -ForegroundColor Red
    }
}

Write-Host "`n"
