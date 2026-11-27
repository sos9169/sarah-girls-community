# Rollback Script for Sarah Girls Community (Git + Data Store Snapshot)
param (
    [ValidateSet("status", "snapshot", "restore-data", "git-previous")]
    [string]$Action = "status"
)

Write-Host "=== Sarah Girls Community | Rollback & Recovery Utility ===" -ForegroundColor Magenta

$DataFile = Join-Path $PSScriptRoot "..\data\product-admin-store.json"
$SnapshotFile = Join-Path $PSScriptRoot "..\data\product-admin-store.snapshot.json"

if ($Action -eq "status") {
    Write-Host "`n[Git History - Last 5 Commits]:" -ForegroundColor Cyan
    git log -n 5 --oneline
    if (Test-Path $SnapshotFile) {
        $info = Get-Item $SnapshotFile
        Write-Host "`n[Data Snapshot]: Available (Last saved: $($info.LastWriteTime))" -ForegroundColor Green
    } else {
        Write-Host "`n[Data Snapshot]: No local snapshot file yet." -ForegroundColor Yellow
    }
}
elseif ($Action -eq "snapshot") {
    if (Test-Path $DataFile) {
        Copy-Item $DataFile $SnapshotFile -Force
        Write-Host "[OK] Data store snapshot created successfully at $SnapshotFile" -ForegroundColor Green
    } else {
        Write-Host "No custom data file found to snapshot." -ForegroundColor Yellow
    }
}
elseif ($Action -eq "restore-data") {
    if (Test-Path $SnapshotFile) {
        Copy-Item $SnapshotFile $DataFile -Force
        Write-Host "[OK] Rolled back data store from snapshot successfully!" -ForegroundColor Green
    } else {
        Write-Host "No snapshot file found to restore." -ForegroundColor Red
    }
}
elseif ($Action -eq "git-previous") {
    Write-Host "Rolling back working tree to previous commit..." -ForegroundColor Yellow
    git revert --no-edit HEAD
    Write-Host "[OK] Git revert completed." -ForegroundColor Green
}
