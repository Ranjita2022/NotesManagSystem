# Test the API endpoints
Write-Host "Testing Backend API..." -ForegroundColor Green

# Test Users endpoint
Write-Host "`nFetching users..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method Get
    Write-Host "Users found: $($users.Count)" -ForegroundColor Cyan
    $users | Format-Table -AutoSize
} catch {
    Write-Host "Error fetching users: $_" -ForegroundColor Red
}

# Test Tasks endpoint
Write-Host "`nFetching tasks..." -ForegroundColor Yellow
try {
    $tasks = Invoke-RestMethod -Uri "http://localhost:8080/api/tasks" -Method Get
    Write-Host "Tasks found: $($tasks.Count)" -ForegroundColor Cyan
    $tasks | Format-Table -AutoSize
} catch {
    Write-Host "Error fetching tasks: $_" -ForegroundColor Red
}
