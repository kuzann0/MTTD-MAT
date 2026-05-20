$uri = "http://localhost:8000/backend/api/login.php"
Write-Host "Testing OLD API: $uri"

try {
    $body = ConvertTo-Json @{
        username = "admin"
        password = "password"
    }
    
    Write-Host "Request body: $body"
    
    $response = Invoke-WebRequest -Uri $uri `
        -Method Post `
        -ContentType "application/json" `
        -Body $body `
        -ErrorVariable err -ErrorAction SilentlyContinue
    
    if ($response) {
        Write-Host "SUCCESS: $($response.StatusCode)"
        Write-Host "Response: $($response.Content)" | ConvertFrom-Json | ConvertTo-Json
    } else {
        Write-Host "FAILED"
        if ($err) {
            Write-Host "Error: $($err[0])"
        }
    }
} catch {
    Write-Host "Exception: $($_.Exception.Message)"
}

Write-Host "`n--- Now testing NEW API ---`n"

$uri2 = "http://localhost:8000/api/auth/login"
Write-Host "Testing NEW API: $uri2"

try {
    $response2 = Invoke-WebRequest -Uri $uri2 `
        -Method Post `
        -ContentType "application/json" `
        -Body $body `
        -ErrorVariable err2 -ErrorAction SilentlyContinue
    
    if ($response2) {
        Write-Host "SUCCESS: $($response2.StatusCode)"
        Write-Host "Response: $($response2.Content)"
    } else {
        Write-Host "FAILED"
        if ($err2) {
            Write-Host "Error: $($err2[0])"
        }
    }
} catch {
    Write-Host "Exception: $($_.Exception.Message)"
}
