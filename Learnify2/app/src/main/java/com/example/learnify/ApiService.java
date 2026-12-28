package com.example.learnify;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Field;
import retrofit2.http.FormUrlEncoded;
import retrofit2.http.GET;
import retrofit2.http.Headers;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.Part;
import retrofit2.http.Query;

public interface ApiService {

    @Headers("Content-Type: application/json")
    @POST("add_user.php")
    Call<AddUserResponse> addUser(@Body AddUserRequest request);

    @Headers("Content-Type: application/json")
    @POST("login.php")
    Call<LoginResponse> login(@Body LoginRequest request);

    // Fetch list of users (no body required)
    @Headers("Content-Type: application/json")
    @POST("get_users.php")
    Call<GetUsersResponse> getUsers();

    // Update a user's basic details
    @Headers("Content-Type: application/json")
    @POST("update_user.php")
    Call<GenericResponse> updateUser(@Body UpdateUserRequest request);

    // Delete a user
    @Headers("Content-Type: application/json")
    @POST("delete_user.php")
    Call<GenericResponse> deleteUser(@Body DeleteUserRequest request);

    // Get user profile by id (GET with query param)
    @GET("get_user_profile.php")
    Call<UserProfileResponse> getUserProfile(@Query("user_id") int userId);

    // Get staff profile (only returns when role = 'Staff')
    @GET("get_staff_profile.php")
    Call<GetStaffProfileResponse> getStaffProfile(@Query("user_id") int userId);

    // Fees
    @Headers("Content-Type: application/json")
    @POST("add_fee.php")
    Call<GenericResponse> addFee(@Body AddFeeRequest request);

    @GET("get_fees.php")
    Call<GetFeesResponse> getFees(@Query("status") String status);

    // Events & Holidays
    @GET("get_events.php")
    Call<GetEventsResponse> getEvents();

    // Get total number of students
    @GET("get_total_students.php")
    Call<GetCountResponse> getTotalStudents();

    @GET("get_total_staff.php")
    Call<GetCountResponse> getTotalStaff();

    @GET("get_total_events.php")
    Call<GetCountResponse> getTotalEvents();

    @GET("get_overall_attendance.php")
    Call<GetAttendanceOverallResponse> getOverallAttendance();

    @GET("get_student_attendance.php")
    Call<GetAttendanceOverallResponse> getStudentAttendance(@Query("student_id") int studentId);

    @Headers("Content-Type: application/json")
    @POST("add_event.php")
    Call<GenericResponse> addEvent(@Body AddEventRequest request);

    // Announcements
    @GET("get_announcements.php")
    Call<GetAnnouncementsResponse> getAnnouncements(@Query("role") String role);

    // Student specific notifications endpoint
    @GET("get_student_notifications.php")
    Call<GetStudentNotificationsResponse> getStudentNotifications(@Query("student_id") int studentId);

    // Staff notifications (announcements targeted to staff or all)
    @GET("get_staff_notifications.php")
    Call<GetStaffNotificationsResponse> getStaffNotifications(@Query("staff_id") int staffId);

    // Community messages (chat)
    @GET("get_messages.php")
    Call<GetMessagesResponse> getMessages(@Query("user_id") int userId, @Query("role") String role);

    @Headers("Content-Type: application/json")
    @POST("send_message.php")
    Call<GenericResponse> sendMessage(@Body SendMessageRequest request);

    // Get student's class info (returns class id, grade, section, teacher, etc.)
    @GET("get_my_class.php")
    Call<GetMyClassResponse> getMyClass(@Query("student_id") int studentId);

    // Get subjects for a class id
    @GET("get_my_subjects.php")
    Call<GetMySubjectsResponse> getMySubjects(@Query("class_id") int classId);

    // Fallback: fetch subjects by class name directly when class id is unavailable
    @GET("get_my_subjects.php")
    Call<GetMySubjectsResponse> getMySubjectsByClassName(@Query("class_name") String className);

    @Headers("Content-Type: application/json")
    @POST("add_announcement.php")
    Call<GenericResponse> addAnnouncement(@Body AddAnnouncementRequest request);

    // Password reset
    @Headers("Content-Type: application/json")
    @POST("reset_password.php")
    Call<GenericResponse> resetPassword(@Body ResetPasswordRequest request);

    // Fetch students for a class (for attendance)
    @GET("get_students_for_attendance.php")
    Call<GetStudentsResponse> getStudentsForAttendance(@Query("class_name") String className);

    // Submit attendance
    @Headers("Content-Type: application/json")
    @POST("submit_attendance.php")
    Call<GenericResponse> submitAttendance(@Body SubmitAttendanceRequest request);

    // Get attendance records for a class and date
    @GET("get_class_attendance.php")
    Call<GetClassAttendanceResponse> getClassAttendance(@Query("class_name") String className, @Query("date") String date);

    // Get attendance records for a date (all classes)
    @GET("get_attendance_by_date.php")
    Call<GetAttendanceByDateResponse> getAttendanceByDate(@Query("date") String date);

    // Get attendance summary counts for a class and date
    @GET("get_attendance_summary.php")
    Call<AttendanceSummaryResponse> getAttendanceSummary(@Query("class_name") String className, @Query("date") String date);

    // Upload study material (multipart - pdf + fields)
    @Multipart
    @POST("upload_study_material.php")
    Call<GenericResponse> uploadStudyMaterial(@Part MultipartBody.Part pdf,
                                              @Part("title") RequestBody title,
                                              @Part("subject") RequestBody subject,
                                              @Part("class_name") RequestBody className,
                                              @Part("uploaded_by") RequestBody uploadedBy);

    // Get study materials for a class (subject optional)
    @GET("get_study_materials.php")
    Call<GetStudyMaterialsResponse> getStudyMaterials(@Query("class_name") String className, @Query("subject") String subject);

    // Delete a study material by id
    @FormUrlEncoded
    @POST("delete_study_material.php")
    Call<GenericResponse> deleteStudyMaterial(@Field("material_id") int materialId);

    // ===== AI Quiz endpoints =====
    @Headers("Content-Type: application/json")
    @POST("start_quiz.php")
    Call<StartQuizResponse> startQuiz(@Body StartQuizRequest request);

    @Headers("Content-Type: application/json")
    @POST("submit_quiz.php")
    Call<SubmitQuizResponse> submitQuiz(@Body SubmitQuizRequest request);

    @GET("get_latest_quiz_result.php")
    Call<GetLatestQuizResultResponse> getLatestQuizResult(@Query("student_id") int studentId, @Query("include_answers") boolean includeAnswers);

    // Get subjects eligible for AI quiz (only subjects with >=5 questions)
    @GET("get_quiz_subjects.php")
    Call<GetQuizSubjectsResponse> getQuizSubjects();

}
