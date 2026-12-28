# Learnify Web

The existing Learnify website is being migrated in place to React, Vite, and TypeScript. The original `app.js` and `styles.css` are retained during migration; the React application is the Vite entry point.

## Requirements

- Node.js LTS and npm
- XAMPP Apache/MySQL when working with the existing PHP backend

## Run locally

```powershell
cd C:\xampp\htdocs\Learnify\learnify-web
npm install
npm run dev
```

Vite prints the local URL when the development server starts. Do not open the website through Apache's `/learnify-web/` path while using Vite.

## API configuration

Copy `.env.example` to `.env.local` to override defaults:

- `VITE_API_BASE_URL=/api` sends frontend requests through the Vite proxy.
- `VITE_PHP_API_TARGET=http://localhost` is the XAMPP host; `/api/<endpoint>.php` is rewritten to `/Learnify/<endpoint>.php`.

The proxy only applies to the Vite development server. No database credentials are used by the frontend, and React must communicate through the existing PHP API.

## Current migration stage

Stage 5 Admin modules remain implemented; their behavior is not changed by the Student/Staff work. Admin Home reads school counts, attendance, users, announcements, and upcoming events. Manage Users supports directory, create, update, and delete operations. Announcements supports viewing and creating immediate or scheduled entries. Events & Holidays supports viewing and adding events. Fee Management supports viewing and adding fee records; the existing API has no payment/update/delete endpoint. Staff Attendance loads the roster and saved marks and can submit a selected class/date roster. Staff Study Materials lists class PDFs, uploads, downloads, and supports confirmed deletion. Staff Notifications merges its role-specific feed with role-filtered announcements and supports search/refresh. Staff Profile is read-only. Student Study Materials lists only the assigned class's PDFs and supports search/filter/download. Student Notifications merges the student-specific feed with role-filtered announcements and supports search/refresh. Student Announcements is a separate role-filtered view. Student Classes shows the profile class and requests its subjects. Student AI Quiz provides the existing subject/difficulty/question/result flow; starting/submitting uses existing write APIs and is not used in read-only testing. Staff Messages and Student Community now share the Android-aligned chat UI and existing PHP endpoints. The Staff upload class is selected from existing Student class values to reduce class-name mismatch.

The current PHP API does not issue a session token, so route guards are client-side only and do not replace backend authorization. Several inspected create/update/delete endpoints also do not validate a session or role; do not expose them publicly until authorization is enforced outside this frontend. Staff Study Materials uses the class-scoped `get_study_materials.php`, multipart `upload_study_material.php`, and form-encoded `delete_study_material.php` contracts. Upload and delete actions affect existing files/records and were not invoked during verification. Student Study Materials reads `class_name` from `get_user_profile.php`, then sends that non-empty class to `get_study_materials.php`; it does not call `get_my_class.php`, whose fallback can insert a `student_classes` mapping. Staff class options now come from the existing read-only `get_students_for_attendance.php` service, after validating the Staff profile. The notification feed reads both the role-specific notification endpoint and `get_announcements.php?role=...`, deduplicates matching IDs, and reports a warning if one source fails. The Staff notification endpoint ignores its supplied staff ID and returns rows targeted at `staff` or `all`; the Student endpoint scopes `student`/`all` rows using `users.class_name`. The Admin announcement API filters the separate `send_to` field and may return scheduled rows. These distinct backend filters can produce different records; the frontend does not change them. Student Classes reads the class from `get_user_profile.php` and calls `get_my_subjects.php?class_name=...`; it deliberately avoids `get_my_class.php`. A prior read-only audit found a PHP syntax error in `get_my_subjects.php`, so the web page cannot currently obtain subjects until that existing endpoint is fixed. `submit_attendance.php` deletes existing rows before inserting a class/date submission, so it was not invoked in read-only testing. Other existing write endpoints for account, announcement, event, fee, quiz, and material operations likewise were not invoked as tests.

Earlier read-only API checks confirmed that PHP can retrieve real MySQL-backed data from existing endpoints, but that is not proof that every module is healthy. The audit found the `get_my_subjects.php` syntax error, `get_latest_quiz_result.php` returning HTTP 500, and no Django listener on port 8000. Historical UI smoke checks for several pages used intercepted responses; they are UI-only checks and are not evidence of live API connectivity. The current production build passes. The original site files and backup archive remain inside `learnify-web`.

Admin Profile reads the signed-in administrator's account from `get_user_profile.php` and is read-only. Student AI Quiz reads `get_quiz_subjects.php` and `get_latest_quiz_result.php`; the previous live audit found the latter returning HTTP 500. The quiz player uses the existing `start_quiz.php` and `submit_quiz.php` POST contracts only when a Student explicitly starts/submits. Starting creates Django quiz/question rows; submitting creates Django results and can insert MySQL attempt/answer rows. These writes were not used for testing. The PHP subject endpoint omits question counts even though the Django generator requires at least five questions for the selected subject and difficulty. Django was unreachable on port 8000 during the earlier audit, so end-to-end quiz operation remains unverified.

Student Profile reuses the role-validated, read-only `get_user_profile.php` service shared with class-scoped student views. It displays the profile fields exposed by that endpoint; password values are not returned or displayed, and no profile edit operation is available.

Historical Student Profile browser smoke checks used intercepted responses; they verified presentation only and did not verify live profile connectivity.

Student Community and Staff Messages share one role-aware page. It validates the saved profile before requesting messages, then polls `get_messages.php` with the signed-in ID and uppercase role, deduplicating by message ID. Sending targets the opposite role with a null recipient ID, as in Android; it invokes `send_message.php` only when the user explicitly submits the composer. Both PHP handlers still contain conditional `ALTER TABLE` statements, so the current database was checked first: `recipient_role` and `recipient_id` exist in `learnify_db`. The live Staff chat page then loaded actual messages through the GET endpoint. No message was sent; the endpoints trust client-supplied IDs/roles and do not provide backend authorization.

Current read-only findings for Study Materials: the shared browser's saved Student ID 822 has no corresponding `users` row, and `get_user_profile.php` returns “User not found”; the Student page now offers sign-out/re-login for this stale session. The database contains four material records across two class values, and all four stored file paths resolve to files. A real class-scoped GET through the Vite proxy returned a material and its download link returned HTTP 200 to HEAD. However, none of those four material class values matches any current Student `users.class_name`, even after trimming/case normalization. The page correctly does not request all classes, so these existing rows cannot appear for current Students unless their class assignments are reconciled outside this frontend-only scope. No material was uploaded, deleted, or modified.

Latest validation: TypeScript and the Vite production build pass (with the existing large-chunk warning). The Staff chat browser page displayed actual database messages; the Staff class selector loaded the existing Student class values. A Student role with a valid account was not available for browser verification. No chat send, upload, delete, attendance write, or other database mutation was used in testing.
