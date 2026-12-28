package com.example.learnify;

import java.util.Map;
import com.google.gson.annotations.SerializedName;

public class SubmitQuizRequest {
    private String quiz_id;
    private Map<String, String> answers; // question_id -> option letter (A/B/C/D)
    private int student_id;
    private String subject;

    @SerializedName("class")
    private String class_name;

    public SubmitQuizRequest(String quiz_id, Map<String, String> answers, int student_id, String subject, String class_name) {
        this.quiz_id = quiz_id;
        this.answers = answers;
        this.student_id = student_id;
        this.subject = subject;
        this.class_name = class_name;
    }

    public String getQuiz_id() { return quiz_id; }
    public Map<String, String> getAnswers() { return answers; }
    public int getStudent_id() { return student_id; }
    public String getSubject() { return subject; }
    public String getClass_name() { return class_name; }
}
