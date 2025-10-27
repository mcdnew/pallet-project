# EPAL Marketplace - Complete Installation & User Manual

**A Step-by-Step Guide for Complete Beginners**

---

## Table of Contents

1. [Prerequisites Installation](#prerequisites-installation)
2. [Project Setup](#project-setup)
3. [Starting the Application](#starting-the-application)
4. [First-Time User Guide](#first-time-user-guide)
5. [User Workflows](#user-workflows)
6. [Administration Guide](#administration-guide)
7. [Troubleshooting](#troubleshooting)
8. [Stopping the Application](#stopping-the-application)

---

## Prerequisites Installation

### Step 1: Install Docker Desktop

**For Windows:**
1. Go to https://www.docker.com/products/docker-desktop/
2. Click "Download for Windows"
3. Run the installer (Docker Desktop Installer.exe)
4. Follow the installation wizard
5. Restart your computer when prompted
6. Open Docker Desktop and wait for it to start (you'll see a green light in the bottom-left)

**For macOS:**
1. Go to https://www.docker.com/products/docker-desktop/
2. Click "Download for Mac" (choose Intel or Apple Silicon based on your Mac)
3. Open the downloaded .dmg file
4. Drag Docker to Applications
5. Open Docker from Applications
6. Grant permissions when asked
7. Wait for Docker to start (green light in menu bar)

**For Linux (Ubuntu/Debian):**
```bash
# Update package index
sudo apt-get update

# Install prerequisites
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up the repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (to run without sudo)
sudo usermod -aG docker $USER

# Log out and log back in for group changes to take effect
```

**Verify Docker Installation:**
```bash
docker --version
docker compose version
```

You should see version numbers (e.g., "Docker version 24.x.x")

---

### Step 2: Install Node.js (version 18 or higher)

**For Windows & macOS:**
1. Go to https://nodejs.org/
2. Download the "LTS" (Long Term Support) version
3. Run the installer
4. Follow the installation wizard (accept all defaults)
5. Restart your terminal/command prompt

**For Linux (Ubuntu/Debian):**
```bash
# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

**Verify Node.js Installation:**
```bash
node --version
```

You should see v18.x.x or higher.

---

### Step 3: Install pnpm (Package Manager)

**For all operating systems:**
```bash
npm install -g pnpm
```

**Verify pnpm Installation:**
```bash
pnpm --version
```

You should see version 8.x.x or higher.

---

### Step 4: Install Git

**For Windows:**
1. Go to https://git-scm.com/download/win
2. Download and run the installer
3. Follow the installation wizard (accept all defaults)
4. Restart your terminal

**For macOS:**
```bash
# Install using Homebrew (if you have it)
brew install git

# OR download from https://git-scm.com/download/mac
```

**For Linux:**
```bash
sudo apt-get update
sudo apt-get install -y git
```

**Verify Git Installation:**
```bash
git --version
```

---

## Project Setup

### Step 5: Download the Project

Open your terminal (Command Prompt on Windows, Terminal on macOS/Linux) and run:

```bash
# Navigate to where you want to store the project
cd ~

# Clone the repository
git clone https://github.com/mcdnew/pallet-project.git

# Enter the project directory
cd pallet-project
```

---

### Step 6: Install Project Dependencies

```bash
# Install all required packages (this may take 2-5 minutes)
pnpm install
```

You'll see a progress bar as packages are downloaded.

---

### Step 7: Set Up Environment Variables

**Create the environment file:**

```bash
# Copy the example environment file
cp .env.example .env
```

**Edit the .env file (optional for development):**

The default values work fine for local development. You can use them as-is.

If you want to customize, open `.env` in a text editor and modify values.

---

### Step 8: Start Docker Services

**Make sure Docker Desktop is running**, then:

```bash
# Start all infrastructure services (Postgres, Redis, MinIO, Mailhog)
docker compose up -d
```

**Wait for services to start (about 30-60 seconds).**

**Verify services are running:**
```bash
docker compose ps
```

You should see 5 services running:
- `epal_postgres`
- `epal_redis`
- `epal_minio`
- `epal_minio_setup`
- `epal_mailhog`

---

### Step 9: Set Up the Database

**Generate Prisma Client:**
```bash
pnpm db:generate
```

**Create Database Schema:**
```bash
pnpm db:migrate
```

When prompted "Are you sure you want to create and apply this migration?", type `yes` and press Enter.

**Seed Database with Sample Data:**
```bash
pnpm db:seed
```

You should see output like:
```
Cleaned existing data
Seeded 154 postcodes
Created invite codes
Created companies
Created accounts
...
Seed completed successfully!
```

---

## Starting the Application

### Step 10: Start the Application

**You need TWO terminal windows/tabs:**

**Terminal 1 - Start the Web Server:**
```bash
# In the project directory
pnpm dev
```

Wait until you see:
```
✓ Ready in 3.5s
○ Local:   http://localhost:3000
```

**Terminal 2 - Start the Background Workers:**

Open a new terminal, navigate to the project directory, and run:
```bash
cd ~/pallet-project
pnpm worker:dev
```

You should see:
```
Workers started
```

**Your application is now running!**

---

## First-Time User Guide

### Step 11: Access the Application

Open your web browser and go to:
```
http://localhost:3000
```

You should see the EPAL Marketplace homepage.

---

### Step 12: Access Supporting Services

**Mailhog (Email Viewer) - View Magic Link Emails:**
```
http://localhost:8025
```

**MinIO Console (File Storage) - View Uploaded Photos:**
```
http://localhost:9001
```
- Username: `minioadmin`
- Password: `minioadmin`

**Database Viewer (Prisma Studio):**

Open a new terminal and run:
```bash
cd ~/pallet-project
pnpm db:studio
```

Then open: `http://localhost:5555`

---

## User Workflows

### Workflow 1: Create Your First Account (Seller)

1. **Go to the homepage:** http://localhost:3000

2. **Click "Redeem Invite Code"**

3. **Enter the following information:**
   - Invite Code: `SELLER2024`
   - Email: `your.email@example.com` (any email)
   - Full Name: `Your Name`
   - Phone: `+49 123 456789` (optional)
   - Country: Select `Germany`

4. **Click "Create Account"**

5. **You'll be redirected to the login page**

---

### Workflow 2: Sign In with Magic Link

1. **On the login page**, enter the email you just registered: `your.email@example.com`

2. **Click "Send Magic Link"**

3. **Open Mailhog in another browser tab:** http://localhost:8025

4. **You'll see an email "Sign in to EPAL Marketplace"**

5. **Click on the email to open it**

6. **Click the blue "Sign In" button in the email**

7. **You're now signed in!** You'll see the Dashboard.

---

### Workflow 3: Set Up Your Company Profile

1. **From the Dashboard, click "Manage Company"**

2. **Fill in your company information:**
   - Legal Name: `My Pallet Company GmbH`
   - VAT Number: `DE123456789`
   - Address: `Industriestraße 45, 10115 Berlin, Germany`
   - EPAL License Number: `DE-EPAL-001234` (optional)
   - Country: `DE`

3. **Click "Save Changes"**

Your company profile is now set up!

---

### Workflow 4: Create Your First Listing (Seller)

1. **From the Dashboard, click "Create Listing"** OR go to http://localhost:3000/listings/new

2. **Fill in the listing details:**

   **Pallet Details:**
   - Grade: `Grade A (New/Like-new)`
   - Condition: `New`
   - ISPM-15 Treatment: `Heat Treatment (HT)`
   - Load Method: `Bundled`

   **Quantity & Pricing:**
   - Quantity Available: `1000`
   - Minimum Order: `100`
   - Price per Unit (EUR): `12.50`
   - Lead Time (days): `3`

   **Location & Delivery:**
   - Pickup Postcode: `10115`
   - Delivery Radius (km): `100`
   - Stack Height (cm): `180` (optional)

   **Optional Information:**
   - Title: `Grade A New EUR1 Pallets - ISPM-15 HT`
   - Description: `Brand new Grade A EUR1 pallets with heat treatment. Perfect for export.`

   **Checkboxes:**
   - ☐ Price includes VAT (leave unchecked)
   - ☑ Delivery offered (check this)

3. **Click "Create Listing"**

Your listing is created! It will be in "draft" status initially.

---

### Workflow 5: Browse Listings (Buyer)

1. **From the homepage or dashboard, click "Browse Listings"** OR go to http://localhost:3000/browse

2. **Use the search filters:**
   - Country: Select `Germany`
   - Postcode: Enter `10115`
   - Radius (km): `100`
   - Grade: Select `Grade A` (optional)
   - Condition: Select `New` (optional)

3. **Click "Search"**

4. **You'll see matching listings with:**
   - Grade and condition
   - Quantity and price
   - Location (postcode)
   - Verification badges

5. **Click "View Details"** on any listing to see full information

---

### Workflow 6: Send an Inquiry (Buyer)

**First, create a buyer account:**

1. **Log out** (if logged in as seller)

2. **Go to** http://localhost:3000/invite

3. **Create a buyer account:**
   - Invite Code: `BUYER2024`
   - Email: `buyer@example.com`
   - Full Name: `Buyer Name`
   - Country: `Germany`

4. **Click "Create Account"**

5. **Sign in using the magic link** (check Mailhog at http://localhost:8025)

**Now send an inquiry:**

6. **Go to Browse:** http://localhost:3000/browse

7. **Find a listing and click "View Details"**

8. **Click "Send Inquiry"** (button on the listing detail page)

9. **Fill in the inquiry form:**
   - Message: `I'm interested in 200 units. Can you deliver to Amsterdam?`
   - Quantity Requested: `200`
   - ☑ Delivery Needed (check this)

10. **Click "Submit Inquiry"**

11. **The seller will receive an email notification** (check Mailhog)

---

### Workflow 7: View and Respond to Inquiries (Seller)

1. **Log in as a seller** (if not already)

2. **Go to Dashboard** and **click "View Inquiries"** OR go to http://localhost:3000/inquiries

3. **You'll see all inquiries for your listings**

4. **Click on an inquiry to view the conversation**

5. **Type a response:**
   ```
   Yes, we can deliver to Amsterdam. Delivery cost would be €150 for 200 units. Lead time 5 days.
   ```

6. **Click "Send"**

7. **The buyer receives an email notification** (check Mailhog)

---

### Workflow 8: Request Freight Quote

1. **As a buyer, open an inquiry**

2. **Click "Request Freight Quote"**

3. **Fill in the freight details:**
   - From Postcode: `10115`
   - To Postcode: `1011` (Amsterdam)
   - Number of Stacks: `6`
   - Estimated Weight (kg): `3600`

4. **Click "Submit Request"**

5. **Freight partners receive an email** (configured in environment variables)

---

## Administration Guide

### Admin Workflow 1: Access Admin Features

1. **Create an admin account:**
   - Go to http://localhost:3000/invite
   - Invite Code: `ADMIN2024`
   - Email: `admin@example.com`
   - Fill in other details

2. **Sign in with magic link**

3. **From the Dashboard, you'll see admin-only cards:**
   - Moderation
   - Analytics
   - Company Management

---

### Admin Workflow 2: Review Compliance Flags

1. **Go to** http://localhost:3000/admin/moderation

2. **You'll see pending compliance flags:**
   - High severity: Missing stamps on repaired pallets
   - Medium severity: Missing photo angles
   - Medium severity: ISPM-15 inconsistencies

3. **Review each flag:**
   - Click "View Listing" to see the listing
   - Check if the issue is valid

4. **Resolve the flag:**
   - Click "Resolve" if the issue is fixed or not applicable
   - OR click "Reject Listing" if it violates policies

---

### Admin Workflow 3: Approve/Reject Listings

1. **Go to Moderation:** http://localhost:3000/admin/moderation

2. **See pending listings** (status: "pending")

3. **Review the listing:**
   - Check all photos are present
   - Verify information is accurate
   - Check for compliance flags

4. **Take action:**
   - Click "Approve" to make the listing active
   - OR click "Reject" and provide a reason

5. **Approved listings appear in Browse**

---

### Admin Workflow 4: Verify Companies

1. **Go to** http://localhost:3000/admin/companies

2. **See all registered companies**

3. **Review company details:**
   - Legal name
   - VAT number
   - EPAL license number
   - Supporting documents

4. **Verify a company:**
   - Click "Verify" if documents are valid
   - Verified companies get a badge on their listings

---

### Admin Workflow 5: View Analytics

1. **Go to** http://localhost:3000/admin/analytics

2. **View platform metrics:**
   - Total listings (active/pending/rejected)
   - Total inquiries
   - Company statistics
   - Response rates

3. **Access detailed metrics API:**
   ```
   http://localhost:3000/api/metrics
   ```

This returns JSON data for external monitoring tools.

---

## Troubleshooting

### Problem: "Cannot connect to Docker"

**Solution:**
```bash
# Check if Docker is running
docker ps

# If not running, start Docker Desktop
# On Linux:
sudo systemctl start docker

# Then restart the services
docker compose down
docker compose up -d
```

---

### Problem: "Port already in use"

**Solution:**
```bash
# Find what's using the port (example for port 3000)
# On macOS/Linux:
lsof -i :3000

# On Windows (in PowerShell):
netstat -ano | findstr :3000

# Kill the process or change the port in your environment
```

---

### Problem: "Database connection failed"

**Solution:**
```bash
# Stop all services
docker compose down

# Remove volumes (this will delete data)
docker compose down -v

# Start fresh
docker compose up -d

# Wait 60 seconds for services to fully start

# Re-run migrations and seed
pnpm db:migrate
pnpm db:seed
```

---

### Problem: "pnpm: command not found"

**Solution:**
```bash
# Install pnpm globally
npm install -g pnpm

# Verify installation
pnpm --version
```

---

### Problem: "Prisma Client not generated"

**Solution:**
```bash
# Generate the Prisma client
pnpm db:generate

# If that fails, try:
npx prisma generate
```

---

### Problem: "Magic link email not arriving"

**Solution:**
1. Check Mailhog is running:
   ```bash
   docker compose ps | grep mailhog
   ```

2. Go to Mailhog UI: http://localhost:8025

3. Check the email went to the right address

4. Try sending the magic link again

5. If still not working, check Docker logs:
   ```bash
   docker compose logs mailhog
   ```

---

### Problem: "Worker not processing jobs"

**Solution:**
```bash
# Check Redis is running
docker compose ps | grep redis

# Restart workers
# In Terminal 2, press Ctrl+C to stop workers
# Then restart:
pnpm worker:dev
```

---

### Problem: "Page not found (404)"

**Solution:**
1. Make sure the dev server is running (Terminal 1)
2. Check the URL is correct (http://localhost:3000)
3. Try restarting the dev server:
   ```bash
   # Press Ctrl+C to stop
   # Then restart:
   pnpm dev
   ```

---

### Problem: "Photos not uploading"

**Solution:**
```bash
# Check MinIO is running
docker compose ps | grep minio

# Access MinIO console: http://localhost:9001
# Login: minioadmin / minioadmin
# Check if bucket "epal-photos" exists

# If not, restart services:
docker compose down
docker compose up -d
```

---

## Stopping the Application

### Graceful Shutdown

**Stop the application servers:**

1. **In Terminal 1 (dev server):** Press `Ctrl+C`
2. **In Terminal 2 (workers):** Press `Ctrl+C`

**Stop Docker services:**
```bash
docker compose down
```

**To stop and remove all data:**
```bash
# This will delete all database data, uploaded files, etc.
docker compose down -v
```

---

## Quick Reference - Common Commands

### Daily Startup (After Initial Setup)

```bash
# 1. Start Docker services
docker compose up -d

# 2. Start dev server (Terminal 1)
pnpm dev

# 3. Start workers (Terminal 2, new window)
pnpm worker:dev
```

### Daily Shutdown

```bash
# Stop servers (Ctrl+C in both terminals)

# Stop Docker
docker compose down
```

### Reset Everything (Fresh Start)

```bash
# Stop and remove all data
docker compose down -v

# Restart services
docker compose up -d

# Re-run migrations and seed
pnpm db:migrate
pnpm db:seed

# Start servers again
pnpm dev        # Terminal 1
pnpm worker:dev # Terminal 2
```

### View Logs

```bash
# Application logs (in Terminal 1 and 2)

# Docker service logs
docker compose logs postgres
docker compose logs redis
docker compose logs minio
docker compose logs mailhog

# Follow logs in real-time
docker compose logs -f postgres
```

### Database Management

```bash
# Open Prisma Studio (database GUI)
pnpm db:studio

# Reset database
pnpm db:reset

# Create new migration
pnpm db:migrate

# Seed database
pnpm db:seed
```

---

## Pre-Seeded Test Accounts

The database seed creates these test accounts:

### Admin Account
- Email: `admin@epal-marketplace.local`
- Role: Admin
- Company: None (admin doesn't need a company)

### Seller Accounts (Germany)
- Email: `hans@deutsche-paletten.de`
- Company: Deutsche Paletten GmbH
- Verified: ✅ Yes
- Has listings: Yes

- Email: `klaus@holzpaletten.de`
- Company: Holz & Paletten Berlin GmbH
- Verified: ✅ Yes
- Has listings: Yes

### Seller Accounts (Poland)
- Email: `piotr@europallets.pl`
- Company: EuroPallets Polska
- Verified: ✅ Yes
- Has listings: Yes

- Email: `anna@krakow-wood.pl`
- Company: Kraków Wood Trading
- Verified: ❌ No
- Has listings: Yes

### Seller Accounts (Netherlands)
- Email: `jan@nlpallet.nl`
- Company: NL Pallet Solutions
- Verified: ❌ No
- Has listings: Yes

### Buyer Accounts
- Email: `peter@amsterdam-logistics.nl` (Netherlands)
- Email: `friedrich@hamburg-import.de` (Germany)
- Email: `katarzyna@warsaw-dist.pl` (Poland)

### Invite Codes
- `ADMIN2024` - Create admin accounts (5 uses)
- `SELLER2024` - Create seller accounts (20 uses)
- `BUYER2024` - Create buyer accounts (20 uses)

---

## Support & Resources

### Useful URLs (When Running)

- **Application:** http://localhost:3000
- **Mailhog (Emails):** http://localhost:8025
- **MinIO Console:** http://localhost:9001
- **Prisma Studio:** http://localhost:5555 (after running `pnpm db:studio`)

### Database Connection (for external tools)

```
Host: localhost
Port: 5432
Database: epal_marketplace
Username: epal
Password: epal_secret
```

### Redis Connection

```
Host: localhost
Port: 6379
No password (development)
```

---

## Next Steps

After completing this guide, you can:

1. **Explore the application** using the pre-seeded accounts
2. **Create your own listings** as a seller
3. **Browse and inquire** as a buyer
4. **Moderate content** as an admin
5. **Customize** the environment variables for your needs
6. **Read the technical documentation** in README.md for advanced features

---

## Need Help?

If you encounter issues not covered in this guide:

1. Check the **Troubleshooting** section above
2. Review Docker and application logs
3. Ensure all prerequisites are correctly installed
4. Try a fresh installation from Step 5

---

**Congratulations! You've successfully set up and learned how to use the EPAL Marketplace!** 🎉

---

*Last Updated: October 2024*
*Version: 1.0.0*
