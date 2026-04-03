# Quick Setup & Testing Guide

## 🚀 Backend Setup

### 1. Update Database Schema
The JPA `ddl-auto=update` will automatically create new columns:
- `books.image_url`
- `users.profile_image`
- `users.phone`

### 2. Create Upload Directories
```bash
mkdir -p backend/uploads/books
mkdir -p backend/uploads/profiles
```

### 3. Configure Email (Optional but Recommended)
Edit `backend/src/main/resources/application.properties`:

For Gmail:
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password  # Use app-specific password, not regular password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### 4. Build & Run Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend runs on: `http://localhost:8081`

---

## 🎨 Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 🧪 Testing Scenarios

### Test 1: Book Image Upload (Admin)
**Steps:**
1. Login as admin
2. Go to Books page
3. Click "Add Book"
4. Fill form details
5. Upload a book image
6. Click "Save Book"
7. Go to Catalog and verify image displays

**Expected Result:** Book shows image in catalog

---

### Test 2: Borrow Limit Enforcement (User)
**Steps:**
1. Login as regular user
2. Go to Book Catalog
3. Note "Books Borrowed: 0/3" display
4. Request to borrow books until you have 3
5. Try to request 4th book

**Expected Result:** 
- Shows "Books Borrowed: 3/3" with "Limit reached" warning
- "Request to Borrow" button disabled with tooltip "You have reached the borrow limit"

---

### Test 3: Profile Management (User)
**Steps:**
1. Login as user
2. Click Profile icon → "My Profile" in Navbar
3. Update name and email
4. Upload profile photo
5. Click "Save Changes"
6. Verify profile updates

**Expected Result:** Profile page refreshes with new data

---

### Test 4: Change Password (User)
**Steps:**
1. From UserProfile page, click "Change Password"
2. Enter current password
3. Enter new password (6+ chars)
4. Confirm new password
5. Submit

**Expected Result:** 
- Success message shows
- Can login with new password

---

### Test 5: Forgot Password (User)
**Steps:**
1. Go to Login
2. Click "Forgot Password"
3. Enter email
4. (If email configured) Check email for reset link
5. (If email not configured) Use displayed token
6. Go to reset link or enter token manually
7. Enter new password
8. Go to Login with new password

**Expected Result:** Password reset successfully

---

### Test 6: Clear All Books (Admin)
**Steps:**
1. Login as admin
2. Add several books with images
3. Go to Books page
4. Click "Clear Data" button
5. Confirm both dialogs
6. Verify all books deleted

**Expected Result:**
- All books removed
- Success message shown
- "Clear Data" button shows "No books available"

---

### Test 7: Book Images Database
**Steps:**
1. Add book with image as admin
2. Database check: `SELECT image_url FROM books;`
3. File system check: `ls -la backend/uploads/books/`

**Expected Result:**
- Database has filename in image_url
- File exists in uploads/books directory

---

## 🔍 Troubleshooting

### Issue: Images not displaying
**Solution:**
- Check `uploads/books/` directory exists
- Verify image URL is correct in database
- Check file permissions

### Issue: Profile image upload fails
**Solution:**
- Ensure `uploads/profiles/` directory exists
- Check file size (should be < 5MB)
- Verify image format (jpg, png, gif, webp)

### Issue: Email not sending
**Solution:**
- Verify SMTP credentials in application.properties
- Check firewall/antivirus not blocking port 587
- For Gmail, use App Password (not regular password)
- Allow "Less secure apps" in Gmail settings if using regular password

### Issue: Borrow limit not working
**Solution:**
- Refresh page after borrowing books
- Check database: `SELECT COUNT(*) FROM transactions WHERE user_id=? AND status='ISSUED';`
- Verify GET `/api/borrow-requests/count` returns correct count

### Issue: Clear books button disabled when books exist
**Solution:**
- Check browser console for errors
- Verify API endpoint is correct: `/api/books/clear`
- Check backend is running on port 8081

---

## 📱 API Testing with Curl

### Upload Book Image
```bash
curl -X POST http://localhost:8081/api/books/upload-image \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/image.jpg"
```

### Get Borrow Count
```bash
curl -X GET http://localhost:8081/api/borrow-requests/count \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Profile
```bash
curl -X PUT http://localhost:8081/api/users/profile/update \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "name=John Doe" \
  -F "email=john@example.com" \
  -F "phone=+1-555-0000" \
  -F "file=@/path/to/profile.jpg"
```

### Change Password
```bash
curl -X POST http://localhost:8081/api/users/change-password \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "oldPassword=current&newPassword=newpass123&confirmPassword=newpass123"
```

### Clear All Books
```bash
curl -X DELETE http://localhost:8081/api/books/clear \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 🎯 Verification Checklist

- [ ] Book images upload successfully
- [ ] Book images display in catalog
- [ ] Borrow count shows correctly (X/3)
- [ ] Borrow button disables at limit
- [ ] User can view their profile
- [ ] User can update profile info
- [ ] User can upload profile photo
- [ ] User can change password
- [ ] User can request password reset
- [ ] Admin can clear all books
- [ ] Admin can add books with images
- [ ] Email notifications work (if configured)
- [ ] File permissions are correct
- [ ] No console errors

---

## 📋 Database Schema Updates

View new columns with:
```sql
DESC books;
DESC users;
```

Expected new columns:
- `books.image_url` - VARCHAR(500)
- `users.profile_image` - VARCHAR(500)
- `users.phone` - VARCHAR(20)

---

## 🔐 Default Admin Account

```
Email: admin@library.com
Password: admin
Role: ADMIN
```

**Note:** Change password after first login!

---

## 📞 Support

For detailed information about each feature, refer to `FEATURE_IMPLEMENTATION.md`
