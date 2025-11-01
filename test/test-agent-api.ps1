# Test Agent API with Comprehensive Responses

Write-Host "`n🤖 Testing CME Symbol Finder AI Agent..." -ForegroundColor Cyan
Write-Host "=" * 80

# Test 1: Health Check
Write-Host "`n1️⃣ Testing Agent Health Check (GET)..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/agent" -Method GET -ErrorAction Stop
    Write-Host "✅ Status: $($healthResponse.status)" -ForegroundColor Green
    Write-Host "   Service: $($healthResponse.service)"
    Write-Host "   Version: $($healthResponse.version)"
} catch {
    Write-Host "❌ Health Check Failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Crude Oil Options Query
Write-Host "`n2️⃣ Testing AI Agent - Crude Oil Options..." -ForegroundColor Yellow
try {
    $body = @{
        query = "Find crude oil options expiring next month"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/agent" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
    
    if ($response.error) {
        Write-Host "❌ Error: $($response.error)" -ForegroundColor Red
    } else {
        Write-Host "✅ Query Processed Successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📝 YOUR QUERY:" -ForegroundColor Cyan
        Write-Host "   $($response.query)"
        Write-Host ""
        Write-Host "🤖 AI RESPONSE:" -ForegroundColor Cyan
        Write-Host $response.response
        Write-Host ""
        Write-Host "📊 METADATA:" -ForegroundColor Cyan
        Write-Host ($response.metadata | ConvertTo-Json -Depth 5)
    }
} catch {
    Write-Host "❌ Request Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Gold Futures Query
Write-Host "`n3️⃣ Testing AI Agent - Gold Futures..." -ForegroundColor Yellow
try {
    $body = @{
        query = "I need the symbol for gold futures expiring in 3 months"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/agent" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
    
    if ($response.error) {
        Write-Host "❌ Error: $($response.error)" -ForegroundColor Red
    } else {
        Write-Host "✅ Query Processed Successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📝 YOUR QUERY:" -ForegroundColor Cyan
        Write-Host "   $($response.query)"
        Write-Host ""
        Write-Host "🤖 AI RESPONSE:" -ForegroundColor Cyan
        Write-Host $response.response
    }
} catch {
    Write-Host "❌ Request Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Natural Gas Futures
Write-Host "`n4️⃣ Testing AI Agent - Natural Gas Futures..." -ForegroundColor Yellow
try {
    $body = @{
        query = "What's the trading symbol for natural gas futures for December 2025?"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/agent" -Method POST -Body $body -ContentType "application/json" -ErrorAction Stop
    
    if ($response.error) {
        Write-Host "❌ Error: $($response.error)" -ForegroundColor Red
    } else {
        Write-Host "✅ Query Processed Successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "🤖 AI RESPONSE:" -ForegroundColor Cyan
        Write-Host $response.response
    }
} catch {
    Write-Host "❌ Request Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n" + ("=" * 80)
Write-Host "🎉 AI Agent Tests Complete!" -ForegroundColor Cyan
Write-Host "`n✨ Key Features Demonstrated:" -ForegroundColor Yellow
Write-Host "   ✅ Natural language query understanding"
Write-Host "   ✅ Comprehensive product information"
Write-Host "   ✅ AI-generated formatted responses"
Write-Host "   ✅ Rich metadata with trading platform codes"
Write-Host "   ✅ Professional, helpful explanations"
Write-Host ""
