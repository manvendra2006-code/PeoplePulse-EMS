param(
    [ValidateSet("h2", "mysql")]
    [string]$Profile = "h2"
)

$ErrorActionPreference = "Stop"

$jdk24 = "C:\Program Files\Java\jdk-24"
if (Test-Path $jdk24) {
    $env:JAVA_HOME = $jdk24
    $env:Path = "$jdk24\bin;$env:Path"
}

Write-Host "Starting PeoplePulse Employee Management System ($Profile profile)..." -ForegroundColor Cyan
Write-Host "Open http://localhost:8080 in your browser once started." -ForegroundColor Green

if ($Profile -eq "h2") {
    mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
} else {
    mvn spring-boot:run
}
