Write-Host "Setting up AI Supply Chain Project..."

# 1. Create Virtual Environment if not exists
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv venv
}

# 2. Activate Virtual Environment
Write-Host "Activating virtual environment..."
.\venv\Scripts\Activate.ps1

# 3. Install Dependencies
Write-Host "Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# 4. Run Application
Write-Host "Starting Flask Application..."
python app.py
