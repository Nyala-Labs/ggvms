# 🧪 Manual Testing Guide — Generasi Gemilang VMS

This guide walks you through manually testing **every feature** in the system to make sure everything works before launch.

---

## Before You Start

### Prerequisites
- API server running: `cd server && npm run dev` (port 5000)
- Client running: `cd client && npm run dev` (port 5173)
- Open **two browser windows** side by side:
  - **Window 1:** Admin panel — `http://localhost:5173/login`
  - **Window 2:** Volunteer portal — `http://localhost:5173/portal/login`

### Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@gg.com` | `_OMXlJVA0YP5ati8IVvIshg4` |
| Volunteer | (created via admin) | (set by admin via "Enable Portal") |

### Testing Checklist Legend
- [ ] = Not tested yet
- [x] = Passed
- [!] = Failed (note the issue below)

---

## Part 1: Admin Panel Authentication

### 1.1 Login
- [ ] Go to `http://localhost:5173/login`
- [ ] Enter admin email and password
- [ ] Click "Login"
- [ ] ✅ Should redirect to `/dashboard`
- [ ] ✅ Should see the dashboard with stats (volunteers, hours, events)
- [ ] ✅ Logo (real G logo) appears in the sidebar

### 1.2 Login Errors
- [ ] Try logging in with wrong password
- [ ] ✅ Should show error toast "Invalid email or password"
- [ ] Try logging in with empty fields
- [ ] ✅ Should show validation or error message

### 1.3 Forgot Password
- [ ] Click "Forgot password?" on login page
- [ ] Enter admin email
- [ ] Click "Send reset link"
- [ ] ✅ Should show success message (email is logged to console)
- [ ] Check the server terminal — should see the reset email printed

### 1.4 Logout
- [ ] Click logout in the sidebar
- [ ] ✅ Should redirect to login page
- [ ] ✅ Trying to go back to `/dashboard` should redirect to login

---

## Part 2: Volunteer Management (Admin)

### 2.1 Create Volunteer
- [ ] Go to Volunteers page
- [ ] Click "Add Volunteer" / "New"
- [ ] Fill in: Name, Email, Phone, IC Number, Type (Student)
- [ ] Click "Save"
- [ ] ✅ Should show success toast
- [ ] ✅ New volunteer appears in the list

### 2.2 View Volunteer Details
- [ ] Click on the newly created volunteer
- [ ] ✅ Should show full profile with all fields
- [ ] ✅ Shows "Member since" date
- [ ] ✅ Hours counter shows 0

### 2.3 Edit Volunteer
- [ ] On the volunteer detail page, click "Edit"
- [ ] Change the phone number
- [ ] Click "Save"
- [ ] ✅ Phone number updates
- [ ] ✅ Success toast appears

### 2.4 Archive / Restore Volunteer
- [ ] On volunteer detail, click "Archive"
- [ ] ✅ Volunteer status changes to archived
- [ ] ✅ Volunteer disappears from main list
- [ ] Go to archived view
- [ ] ✅ Archived volunteer appears there
- [ ] Click "Restore"
- [ ] ✅ Volunteer returns to main list

### 2.5 Search & Filter
- [ ] Type a name in the search box
- [ ] ✅ List filters to matching volunteers
- [ ] Clear search
- [ ] ✅ All volunteers appear again
- [ ] Filter by type (Student / Working Adult / etc.)
- [ ] ✅ Only matching types shown
- [ ] Filter by status (Active / Pending / etc.)
- [ ] ✅ Only matching statuses shown

### 2.6 Volunteer Portal Access
- [ ] Open a volunteer detail page
- [ ] Click "Enable Portal" / set a password
- [ ] ✅ Portal access is enabled
- [ ] ✅ Password reset email logged to console

---

## Part 3: Event Management (Admin)

### 3.1 Create Event
- [ ] Go to Events page
- [ ] Click "Create Event"
- [ ] Fill in: Title, Start Date, Location, Max Volunteers
- [ ] Click "Save"
- [ ] ✅ Event appears in the list

### 3.2 Edit Event
- [ ] Click on the event
- [ ] Change the location
- [ ] Click "Save"
- [ ] ✅ Location updates

### 3.3 View Event Registrations
- [ ] Open event detail
- [ ] ✅ Shows registered volunteers
- [ ] ✅ Shows attendance/hours for the event

### 3.4 Delete Event
- [ ] Click "Delete" on an event with no registrations
- [ ] Confirm deletion
- [ ] ✅ Event is removed

---

## Part 4: Attendance / Hours Logging (Admin)

### 4.1 Log Hours
- [ ] Go to an event detail page
- [ ] Select a volunteer
- [ ] Choose a role
- [ ] Enter hours logged (e.g., 4)
- [ ] Click "Save"
- [ ] ✅ Assignment appears in the list
- [ ] ✅ Volunteer's total hours update

### 4.2 Edit Hours
- [ ] Click on an existing assignment
- [ ] Change hours to 6
- [ ] ✅ Hours update in the list

### 4.3 Delete Hours
- [ ] Delete an assignment
- [ ] ✅ Assignment removed
- [ ] ✅ Volunteer's total hours decrease

---

## Part 5: Reports & Dashboard (Admin)

### 5.1 Dashboard
- [ ] Go to Dashboard
- [ ] ✅ Shows total volunteers count
- [ ] ✅ Shows active volunteers count
- [ ] ✅ Shows total hours
- [ ] ✅ Shows upcoming events count
- [ ] ✅ Shows recent registrations
- [ ] ✅ Charts/graphs render correctly

### 5.2 Hours Report
- [ ] Go to Reports > Hours
- [ ] ✅ Shows table of volunteers with hours
- [ ] Search for a volunteer
- [ ] ✅ Filters correctly
- [ ] Filter by event
- [ ] ✅ Shows only matching assignments

### 5.3 Trends Report
- [ ] Go to Reports > Trends
- [ ] ✅ Shows hours trend chart (last 12 months)
- [ ] ✅ Shows signups trend chart

### 5.4 Top Volunteers
- [ ] Go to Reports > Top Volunteers
- [ ] ✅ Shows top 10 volunteers by hours
- [ ] ✅ Sorted correctly (most hours first)

---

## Part 6: Documents & Stories (Admin)

### 6.1 View Documents by Event
- [ ] Go to Documents page
- [ ] ✅ Shows events with their documents grouped
- [ ] ✅ General section shown for non-event documents

### 6.2 Upload Document
- [ ] Select an event
- [ ] Click "Add Document"
- [ ] Enter title, description, and a URL (Google Drive / Dropbox link)
- [ ] Click "Save"
- [ ] ✅ Document appears under the event
- [ ] ✅ Shows uploader name (admin name)

---

## Part 7: Volunteer Stories (Admin)

### 7.1 Create Story
- [ ] Go to Stories page (or Stories tab in Documents)
- [ ] Click "New Story"
- [ ] Select a volunteer, enter title and content
- [ ] Click "Publish"
- [ ] ✅ Story appears in the list

### 7.2 Edit Story
- [ ] Click on a story
- [ ] Change the content
- [ ] ✅ Changes save correctly

---

## Part 8: Support Tickets / Issues (Admin)

### 8.1 View Tickets
- [ ] Go to Issues page
- [ ] ✅ Shows volunteer tickets with "Volunteer ticket" badge
- [ ] ✅ Filter by status (Open / In Progress / Resolved)

### 8.2 Reply to Ticket
- [ ] Click on a volunteer ticket
- [ ] ✅ Shows the conversation thread
- [ ] Type a reply and send
- [ ] ✅ Reply appears in the thread
- [ ] ✅ Shows admin name as author

### 8.3 Update Ticket Status
- [ ] Change ticket status to "In Progress"
- [ ] ✅ Status updates
- [ ] Change to "Resolved"
- [ ] ✅ Status updates

---

## Part 9: Approvals (Admin)

### 9.1 View Pending Requests
- [ ] Go to Approvals page
- [ ] ✅ Shows pending profile change requests
- [ ] ✅ Shows before/after diff table for each request

### 9.2 Approve Request
- [ ] Click "Approve" on a pending request
- [ ] ✅ Toast shows "Approved"
- [ ] ✅ Request moves to "Approved" tab
- [ ] ✅ Volunteer's profile is actually updated

### 9.3 Reject Request
- [ ] Click "Reject" on a pending request
- [ ] ✅ Toast shows "Rejected"
- [ ] ✅ Request moves to "Rejected" tab

---

## Part 10: Volunteer Portal Authentication

### 10.1 Portal Login
- [ ] Open `http://localhost:5173/portal/login`
- [ ] Enter volunteer email and password
- [ ] Click "Login"
- [ ] ✅ Should redirect to portal dashboard
- [ ] ✅ Shows volunteer's name and stats

### 10.2 Portal Login Errors
- [ ] Try wrong password
- [ ] ✅ Shows error toast
- [ ] Try with a non-portal volunteer
- [ ] ✅ Shows appropriate error

### 10.3 Portal Forgot Password
- [ ] Click "Forgot password?" on portal login
- [ ] Enter volunteer email
- [ ] ✅ Shows success message
- [ ] Check server console for reset email

---

## Part 11: Volunteer Portal — Events

### 11.1 Browse Events
- [ ] Go to Events page in portal
- [ ] ✅ Shows upcoming events with details
- [ ] ✅ Shows registration count

### 11.2 Apply for Event
- [ ] Click "Apply" on an event
- [ ] ✅ Status changes to "Applied"
- [ ] ✅ Button changes to "Withdraw"

### 11.3 Withdraw from Event
- [ ] Click "Withdraw" on an applied event
- [ ] ✅ Registration removed
- [ ] ✅ Button changes back to "Apply"

---

## Part 12: Volunteer Portal — My Registrations & Hours

### 12.1 My Registrations
- [ ] Go to My Registrations page
- [ ] ✅ Shows all events the volunteer applied to
- [ ] ✅ Shows status (Applied / Confirmed / etc.)

### 12.2 My Hours
- [ ] Go to My Hours page
- [ ] ✅ Shows total hours
- [ ] ✅ Shows list of assignments with events and roles

---

## Part 13: Volunteer Portal — Support

### 13.1 Create Ticket
- [ ] Go to Support page
- [ ] Click "Report a Problem" / "New Ticket"
- [ ] Enter title, description, category
- [ ] Click "Submit"
- [ ] ✅ Ticket appears in the list

### 13.2 View Ticket Thread
- [ ] Click on the ticket
- [ ] ✅ Shows conversation thread with initial message

### 13.3 Reply to Ticket
- [ ] Type a reply in the thread
- [ ] Click "Send"
- [ ] ✅ Reply appears in the thread
- [ ] ✅ Shows "Volunteer" as author name

---

## Part 14: Volunteer Portal — Documents

### 14.1 View Documents
- [ ] Go to Documents page in portal
- [ ] ✅ Shows all event documents (even for events NOT joined)
- [ ] ✅ Shows document title, description, link, event name

### 14.2 Upload Document (Joined Event Only)
- [ ] Select an event the volunteer has joined
- [ ] Click "Upload Document"
- [ ] Enter title and a Google Drive / Dropbox link
- [ ] Click "Submit"
- [ ] ✅ Document appears under the event

### 14.3 Upload Blocked (Non-Joined Event)
- [ ] Try to upload to an event the volunteer has NOT joined
- [ ] ✅ Upload button should be disabled/hidden
- [ ] ✅ Or server returns 403 error if bypassed

---

## Part 15: Volunteer Portal — Profile

### 15.1 View Profile
- [ ] Go to Profile page
- [ ] ✅ Shows all volunteer details
- [ ] ✅ Shows "Member since" date

### 15.2 Edit Profile (Submit for Approval)
- [ ] Click "Edit Profile"
- [ ] Change phone number
- [ ] Click "Submit for Approval"
- [ ] ✅ Toast shows "Change request submitted"
- [ ] ✅ Banner appears: "Your profile changes are pending admin approval"
- [ ] ✅ Field is read-only while pending

### 15.3 Duplicate Request Blocked
- [ ] While a request is pending, try to submit another
- [ ] ✅ Error: "You already have a pending request"

### 15.4 Request History
- [ ] After admin approves/rejects
- [ ] ✅ Profile page shows request history
- [ ] ✅ Shows status (Approved/Rejected) and any admin note

---

## Part 16: Security Tests

### 16.1 Unauthenticated Access
- [ ] Open browser DevTools → Network tab
- [ ] Without logging in, try accessing `http://localhost:5000/api/volunteers`
- [ ] ✅ Returns 401 Unauthorized

### 16.2 Volunteer Cannot Access Admin Routes
- [ ] Log in as volunteer in the portal
- [ ] Open DevTools → Console
- [ ] Run: `fetch('http://localhost:5000/api/volunteers', { headers: { Authorization: 'Bearer ' + localStorage.getItem('portal_token') } }).then(r => r.json()).then(console.log)`
- [ ] ✅ Returns 401 (volunteer token rejected on admin routes)

### 16.3 Admin Cannot Access Volunteer Portal
- [ ] Log in as admin
- [ ] Open DevTools → Console
- [ ] Run: `fetch('http://localhost:5000/api/portal', { headers: { Authorization: 'Bearer ' + localStorage.getItem('vms_token') } }).then(r => r.json()).then(console.log)`
- [ ] ✅ Returns 401 (admin token rejected on volunteer portal)

### 16.4 Security Headers
- [ ] Open DevTools → Network tab
- [ ] Reload any page
- [ ] Click on the API request → Headers tab
- [ ] ✅ `X-Content-Type-Options: nosniff`
- [ ] ✅ `X-Frame-Options: SAMEORIGIN`
- [ ] ✅ `Strict-Transport-Security` present
- [ ] ✅ `Content-Security-Policy` present

### 16.5 Rate Limiting
- [ ] Open DevTools → Console
- [ ] Run this to send 15 rapid login attempts:
  ```js
  for(let i=0;i<15;i++) fetch('http://localhost:5000/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'test@test.com',password:'wrong'})}).then(r=>console.log(i+1,r.status))
  ```
- [ ] ✅ First 10 return 500 (wrong creds, but server handles it)
- [ ] ✅ Attempts 11+ return 429 (rate limited)

### 16.6 CORS Protection
- [ ] Open DevTools → Console on a different origin (e.g., any website)
- [ ] Try: `fetch('http://localhost:5000/api/health')`
- [ ] ✅ Should be blocked by CORS policy

### 16.7 XSS Protection
- [ ] Create a volunteer with name: `<script>alert('xss')</script>`
- [ ] ✅ Name displays as text, no alert pops up
- [ ] React escapes the HTML automatically

### 16.8 Error Messages Don't Leak Stack Traces
- [ ] Make a request to a non-existent endpoint: `curl http://localhost:5000/api/volunteers/nonexistent123`
- [ ] ✅ Returns a clean JSON error, no stack trace

---

## Part 17: Mobile / Responsive

### 17.1 Admin Panel Mobile
- [ ] Open Chrome DevTools → Toggle Device Toolbar (responsive mode)
- [ ] Set to iPhone / mobile width
- [ ] ✅ Sidebar collapses to hamburger menu
- [ ] ✅ Forms stack vertically
- [ ] ✅ Tables scroll horizontally

### 17.2 Portal Mobile
- [ ] Same as above for the volunteer portal
- [ ] ✅ Sidebar collapses
- [ ] ✅ Event cards stack properly
- [ ] ✅ Forms are usable on small screens

---

## Part 18: Language Switching

### 18.1 Malay Language
- [ ] Click the language toggle (EN/BM) in the header
- [ ] ✅ All text switches to Bahasa Malaysia
- [ ] ✅ Navigation items are translated
- [ ] ✅ Form labels are translated
- [ ] ✅ Toast messages are translated
- [ ] ✅ Error messages are translated

### 18.2 Back to English
- [ ] Toggle back to EN
- [ ] ✅ All text returns to English

---

## Part 19: Loading States & Animations

### 19.1 Loading Screen
- [ ] Refresh the page
- [ ] ✅ Loading screen with G logo appears briefly
- [ ] ✅ Smooth fade-out after data loads

### 19.2 Page Transitions
- [ ] Navigate between pages
- [ ] ✅ Fade-in animation on page load
- [ ] ✅ No jarring flashes

### 19.3 Interactive Feedback
- [ ] Click buttons
- [ ] ✅ Hover effects on buttons
- [ ] ✅ Loading spinners on async actions
- [ ] ✅ Toast notifications animate in/out

---

## Part 20: Data Integrity

### 20.1 Unique Constraints
- [ ] Try creating two volunteers with the same email
- [ ] ✅ Returns 409 error
- [ ] Try registering with an existing email
- [ ] ✅ Returns 409 error

### 20.2 Required Fields
- [ ] Create volunteer without name
- [ ] ✅ Server handles gracefully (no crash)
- [ ] Create event without title
- [ ] ✅ Returns 400 error

### 20.3 Cascade Behavior
- [ ] Archive a volunteer with registrations
- [ ] ✅ Registrations still exist (soft delete)
- [ ] Try to delete an event with registrations
- [ ] ✅ Returns 409 with helpful message

---

## Part 21: Supabase Integration (When Connected)

### 21.1 Avatar Upload
- [ ] Upload a volunteer avatar
- [ ] ✅ If Supabase Storage configured: URL points to Supabase CDN
- [ ] ✅ If not: URL points to local `/uploads/` path
- [ ] ✅ Image displays correctly in volunteer list and detail

### 21.2 Database Connection
- [ ] Server starts without errors
- [ ] ✅ All CRUD operations work
- [ ] ✅ Prisma Studio opens: `cd server && npx prisma studio`

---

## Issues Found During Testing

| # | Feature | Issue Description | Severity | Status |
|---|---------|-------------------|----------|--------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

> Copy this table and fill it in as you find issues during testing.

---

## Quick API Test Commands

For testing API endpoints directly via terminal:

```bash
# Login as admin
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gg.com","password":"_OMXlJVA0YP5ati8IVvIshg4"}' \
  | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d).token)}catch{console.log('')}})")

# List volunteers
curl -s http://localhost:5000/api/volunteers -H "Authorization: Bearer $TOKEN" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).length,'volunteers'))"

# Dashboard stats
curl -s http://localhost:5000/api/reports/dashboard -H "Authorization: Bearer $TOKEN" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log('Volunteers:',j.totalVolunteers,'Hours:',j.totalHours,'Events:',j.eventsCount)})"

# Health check
curl -s http://localhost:5000/api/health
```

---

## Server Console Checks

While testing, keep an eye on the server terminal for:
- [ ] No unhandled errors or crashes
- [ ] Emails are logged (not sent) when password resets are triggered
- [ ] File uploads show in the log
- [ ] No SQL injection attempts in the logs
