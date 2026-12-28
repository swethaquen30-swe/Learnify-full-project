package com.example.learnify;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.os.HandlerCompat;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class QuizPlayerActivity extends AppCompatActivity {

    private Spinner spinnerSubject, spinnerDifficulty;
    private Button btnStartQuiz, btnViewScore, btnNextQuestion;
    private View startQuizView, questionView;
    private ProgressBar progressLoading, questionProgressBar;
    private TextView questionText, questionCountText, questionNumberText;
    private RadioGroup optionsRadioGroup;
    private RadioButton[] optionButtons;
    private BottomNavigationView bottomNavigationView;

    private QuizRepository quizRepository;
    private List<QuizQuestion> questions;
    private int currentQuestionIndex = 0;
    private String currentQuizId;
    private final Map<String, String> answersMap = new HashMap<>();

    // For intent auto-start
    private String desiredSubject = null;
    private String desiredDifficulty = null;

    private boolean isDataLoaded = false;
    private boolean isSubjectSelected = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_quiz_player);
        quizRepository = new QuizRepository();
        initViews();
        setupListeners();
        // Read intent extras if caller requested auto-start
        Intent callerIntent = getIntent();
        if (callerIntent != null) {
            desiredSubject = callerIntent.getStringExtra("subject");
            desiredDifficulty = callerIntent.getStringExtra("difficulty");
        }

        showUiState(UiState.LOADING);
        quizRepository.fetchQuizMetadata(new QuizRepository.QuizDataCallback() {
            @Override
            public void onSuccess(QuizRepository.QuizMetadata metadata, List<QuizQuestion> fetchedQuestions, String quizId) {
                isDataLoaded = true;
                questions = fetchedQuestions;
                updateUiWithQuizData(metadata);
                updateStartButtonState();
                showUiState(UiState.START_VIEW);

                // If caller supplied desiredSubject, try to pre-select and auto-start
                if (desiredSubject != null && !desiredSubject.isEmpty()) {
                    List<String> subjects = metadata.getSubjects();
                    if (subjects != null) {
                        int idx = -1;
                        for (int i = 0; i < subjects.size(); i++) {
                            if (subjects.get(i).equalsIgnoreCase(desiredSubject)) { idx = i; break; }
                        }
                        if (idx >= 0) {
                            // spinner has 'Select Subject' at index 0
                            spinnerSubject.setSelection(idx + 1);
                            isSubjectSelected = true;
                            updateStartButtonState();

                            // set difficulty if provided
                            if (desiredDifficulty != null) {
                                if (desiredDifficulty.equalsIgnoreCase("Easy")) spinnerDifficulty.setSelection(0);
                                else if (desiredDifficulty.equalsIgnoreCase("Medium")) spinnerDifficulty.setSelection(1);
                                else if (desiredDifficulty.equalsIgnoreCase("Hard")) spinnerDifficulty.setSelection(2);
                            }

                            // Start quiz after a short delay to ensure UI updates
                            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> startQuiz(), 250);
                        } else {
                            new androidx.appcompat.app.AlertDialog.Builder(QuizPlayerActivity.this)
                                    .setTitle("Subject not available")
                                    .setMessage("Selected subject is not available for AI quiz. Please pick another subject.")
                                    .setPositiveButton("OK", (d, w) -> d.dismiss())
                                    .show();
                        }
                    }
                }
            }

            @Override
            public void onError(Exception e) {
                isDataLoaded = false;
                showUiState(UiState.ERROR);
            }
        });
    }

    private void initViews() {
        spinnerSubject = findViewById(R.id.spinnerSubject);
        spinnerDifficulty = findViewById(R.id.spinnerDifficulty);
        btnStartQuiz = findViewById(R.id.btnStartQuiz);
        btnViewScore = findViewById(R.id.btnViewScore);
        startQuizView = findViewById(R.id.start_quiz_scroll_view);
        questionView = findViewById(R.id.question_view_container);
        progressLoading = findViewById(R.id.progressLoading);
        questionProgressBar = findViewById(R.id.question_progress_bar);
        questionText = findViewById(R.id.question_text);
        questionCountText = findViewById(R.id.question_count_text);
        questionNumberText = findViewById(R.id.question_number_text);
        optionsRadioGroup = findViewById(R.id.options_radio_group);
        optionButtons = new RadioButton[]{
                findViewById(R.id.option1),
                findViewById(R.id.option2),
                findViewById(R.id.option3),
                findViewById(R.id.option4)
        };
        btnNextQuestion = findViewById(R.id.btnNextQuestion);
        bottomNavigationView = findViewById(R.id.bottom_navigation);
        ImageView imgBack = findViewById(R.id.imgBack);
        imgBack.setOnClickListener(v -> finish());
    }

    private void setupListeners() {
        btnStartQuiz.setOnClickListener(v -> startQuiz());
        btnNextQuestion.setOnClickListener(v -> handleNextQuestionClick());

        spinnerSubject.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                isSubjectSelected = position > 0;
                updateStartButtonState();
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
                isSubjectSelected = false;
                updateStartButtonState();
            }
        });

        setupBottomNavigation();
    }

    private void updateUiWithQuizData(QuizRepository.QuizMetadata metadata) {
        List<String> subjectsWithPrompt = new ArrayList<>();
        subjectsWithPrompt.add("Select Subject");
        subjectsWithPrompt.addAll(metadata.getSubjects());
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, subjectsWithPrompt);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerSubject.setAdapter(adapter);

        // If only 1 subject is available, pre-select it so user can start immediately
        if (metadata.getSubjects() != null && metadata.getSubjects().size() == 1) {
            spinnerSubject.setSelection(1);
            isSubjectSelected = true;
            updateStartButtonState();
        }

        List<String> difficulties = new ArrayList<>();
        difficulties.add("Easy");
        difficulties.add("Medium");
        difficulties.add("Hard");
        ArrayAdapter<String> diffAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, difficulties);
        diffAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerDifficulty.setAdapter(diffAdapter);
    }

    private void startQuiz() {
        if (!isDataLoaded || !isSubjectSelected) {
            androidx.appcompat.app.AlertDialog.Builder b = new androidx.appcompat.app.AlertDialog.Builder(this);
            b.setTitle("Select subject");
            b.setMessage("Please select a subject for the quiz before starting.");
            b.setPositiveButton("OK", (d,w) -> d.dismiss());
            b.show();
            return;
        }

        String subject = spinnerSubject.getSelectedItem().toString();
        String difficulty = spinnerDifficulty.getSelectedItem().toString();

        showUiState(UiState.LOADING);
        quizRepository.startQuiz(subject, difficulty, new QuizRepository.QuizDataCallback() {
            @Override
            public void onSuccess(QuizRepository.QuizMetadata metadata, List<QuizQuestion> fetchedQuestions, String quizId) {
                questions = fetchedQuestions;
                currentQuestionIndex = 0;
                currentQuizId = quizId;
                answersMap.clear();
                showUiState(UiState.QUESTION_VIEW);
                transitionToQuestionView();
                displayQuestion();
            }

            @Override
            public void onError(Exception e) {
                showUiState(UiState.START_VIEW);
                // Show a full dialog with error so the user (and we) can see server message
                android.util.Log.e("Quiz", "Start quiz failed", e);
                runOnUiThread(() -> {
                    androidx.appcompat.app.AlertDialog.Builder b = new androidx.appcompat.app.AlertDialog.Builder(QuizPlayerActivity.this);
                    b.setTitle("Failed to start quiz");
                    b.setMessage(e.getMessage());
                    b.setPositiveButton("OK", (d, w) -> d.dismiss());
                    b.show();
                    Toast.makeText(QuizPlayerActivity.this, "Failed to start quiz: " + e.getMessage(), Toast.LENGTH_LONG).show();
                });
            }
        });
    }

    private void displayQuestion() {
        optionsRadioGroup.clearCheck();
        QuizQuestion currentQuestion = questions.get(currentQuestionIndex);
        questionText.setText(currentQuestion.question);
        for (int i = 0; i < optionButtons.length; i++) {
            optionButtons[i].setText(currentQuestion.options[i]);
        }

        questionProgressBar.setProgress((currentQuestionIndex + 1) * 100 / questions.size());
        questionCountText.setText("Question " + (currentQuestionIndex + 1) + "/" + questions.size());
        questionNumberText.setText(String.valueOf(currentQuestionIndex + 1));
        btnNextQuestion.setText(currentQuestionIndex == questions.size() - 1 ? "Submit" : "Next Question");
    }

    private void handleNextQuestionClick() {
        if (optionsRadioGroup.getCheckedRadioButtonId() == -1) {
            Toast.makeText(this, "Please select an answer", Toast.LENGTH_SHORT).show();
            return;
        }

        int checkedId = optionsRadioGroup.getCheckedRadioButtonId();
        int selectedIndex = -1;
        for (int i = 0; i < optionButtons.length; i++) {
            if (optionButtons[i].getId() == checkedId) {
                selectedIndex = i;
                break;
            }
        }
        if (selectedIndex >= 0) {
            String[] letters = {"A", "B", "C", "D"};
            QuizQuestion currentQuestion = questions.get(currentQuestionIndex);
            answersMap.put(String.valueOf(currentQuestion.id), letters[selectedIndex]);
        }

        if (currentQuestionIndex < questions.size() - 1) {
            currentQuestionIndex++;
            displayQuestion();
        } else {
            if (currentQuizId == null) {
                Toast.makeText(this, "Quiz id missing", Toast.LENGTH_SHORT).show();
                return;
            }

            int userId = getSharedPreferences("learnify_prefs", MODE_PRIVATE).getInt("user_id", -1);
            String subject = spinnerSubject.getSelectedItem().toString();
            String className = ""; // Not used in this context

            SubmitQuizRequest req = new SubmitQuizRequest(currentQuizId, answersMap, userId, subject, className);

            showUiState(UiState.LOADING);
            quizRepository.submitQuiz(req, new QuizRepository.SubmitCallback() {
                @Override
                public void onSuccess(SubmitQuizResponse res) {
                    showUiState(UiState.START_VIEW);
                    Intent intent = new Intent(QuizPlayerActivity.this, ScoreActivity.class);
                    intent.putExtra("score", res.getScore());
                    intent.putExtra("total", res.getTotal());
                    intent.putExtra("subject", subject);
                    startActivity(intent);
                    finish();
                }

                @Override
                public void onError(Exception e) {
                    showUiState(UiState.ERROR);
                    Toast.makeText(QuizPlayerActivity.this, "Failed to submit quiz: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    private void updateStartButtonState() {
        btnStartQuiz.setEnabled(isDataLoaded && isSubjectSelected);
        btnStartQuiz.setAlpha(isDataLoaded && isSubjectSelected ? 1.0f : 0.5f);
    }

    private void transitionToQuestionView() {
        ObjectAnimator fadeOut = ObjectAnimator.ofFloat(startQuizView, "alpha", 1f, 0f);
        ObjectAnimator slideUp = ObjectAnimator.ofFloat(questionView, "translationY", questionView.getHeight(), 0f);
        ObjectAnimator fadeIn = ObjectAnimator.ofFloat(questionView, "alpha", 0f, 1f);

        AnimatorSet set = new AnimatorSet();
        set.playTogether(fadeOut, slideUp, fadeIn);
        set.setDuration(300);
        set.addListener(new AnimatorListenerAdapter() {
            @Override
            public void onAnimationStart(Animator animation) {
                questionView.setVisibility(View.VISIBLE);
            }

            @Override
            public void onAnimationEnd(Animator animation) {
                startQuizView.setVisibility(View.GONE);
            }
        });
        set.start();
    }

    private enum UiState {LOADING, START_VIEW, QUESTION_VIEW, ERROR}

    private void showUiState(UiState state) {
        progressLoading.setVisibility(state == UiState.LOADING ? View.VISIBLE : View.GONE);
        startQuizView.setVisibility(state == UiState.START_VIEW ? View.VISIBLE : View.GONE);
        questionView.setVisibility(state == UiState.QUESTION_VIEW ? View.VISIBLE : View.GONE);
    }

    private void setupBottomNavigation() {
        bottomNavigationView.setSelectedItemId(R.id.nav_ai_quiz);
        bottomNavigationView.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) {
                startActivity(new Intent(this, StudentDashboardActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_ai_quiz) {
                return true;
            } else if (id == R.id.nav_community) {
                startActivity(new Intent(this, CommunityChatActivity.class));
                finish();
                return true;
            } else if (id == R.id.nav_profile) {
                startActivity(new Intent(this, StudentProfileActivity.class));
                finish();
                return true;
            }
            return false;
        });
    }

    static class QuizQuestion {
        final int id;
        final String question;
        final String[] options;
        final int correctOptionIndex;

        QuizQuestion(int id, String question, String[] options, int correctOptionIndex) {
            this.id = id;
            this.question = question;
            this.options = options;
            this.correctOptionIndex = correctOptionIndex;
        }
    }

    private static class QuizRepository {
        private final ExecutorService executor = Executors.newSingleThreadExecutor();
        private final Handler mainThreadHandler = HandlerCompat.createAsync(Looper.getMainLooper());

        interface QuizDataCallback {
            void onSuccess(QuizMetadata metadata, List<QuizQuestion> questions, String quizId);
            void onError(Exception e);
        }

        void fetchQuizMetadata(QuizDataCallback callback) {
            executor.execute(() -> {
                try {
                    ApiService api = ApiClient.getClient().create(ApiService.class);
                    retrofit2.Response<GetQuizSubjectsResponse> resp = api.getQuizSubjects().execute();
                    if (resp.isSuccessful() && resp.body() != null && resp.body().isSuccess()) {
                        List<String> subjects = resp.body().getSubjects();
                        if (subjects == null || subjects.isEmpty()) {
                            final String finalErr = "No subjects available for AI quiz (need at least 5 questions per subject).";
                            mainThreadHandler.post(() -> callback.onError(new Exception(finalErr)));
                        } else {
                            QuizMetadata data = new QuizMetadata(subjects, 5, 10);
                            mainThreadHandler.post(() -> callback.onSuccess(data, new ArrayList<>(), null));
                        }
                    } else {
                        String err = "Failed to fetch subjects";
                        try { if (resp.errorBody() != null) err = resp.errorBody().string(); } catch (Exception ex) {}
                        final String finalErr = err;
                        mainThreadHandler.post(() -> callback.onError(new Exception(finalErr)));
                    }
                } catch (Exception e) {
                    mainThreadHandler.post(() -> callback.onError(e));
                }
            });
        }

        void startQuiz(String subject, String difficulty, QuizDataCallback callback) {
            executor.execute(() -> {
                try {
                    ApiService api = ApiClient.getClient().create(ApiService.class);
                    StartQuizRequest req = new StartQuizRequest(subject, difficulty);
                    retrofit2.Response<StartQuizResponse> resp = api.startQuiz(req).execute();
                    if (resp.isSuccessful() && resp.body() != null && resp.body().isSuccess()) {
                        StartQuizResponse body = resp.body();
                        List<QuizQuestion> list = new ArrayList<>();
                        if (body.getQuestions() != null) {
                            for (QuestionDto qd : body.getQuestions()) {
                                String[] opts = new String[]{qd.getOption_a(), qd.getOption_b(), qd.getOption_c(), qd.getOption_d()};
                                list.add(new QuizQuestion(qd.getId(), qd.getQuestion(), opts, -1));
                            }
                        }

                        if (list.isEmpty()) {
                            final String em = "Server returned zero questions";
                            mainThreadHandler.post(() -> callback.onError(new Exception(em)));
                        } else {
                            mainThreadHandler.post(() -> callback.onSuccess(new QuizMetadata(new ArrayList<>(), list.size(), 10), list, body.getQuiz_id()));
                        }
                    } else {
                        // Try to surface server error message to UI for debugging
                        String errMsg = "Failed to start quiz";
                        try {
                            if (resp.body() != null && resp.body().getMessage() != null && !resp.body().getMessage().isEmpty()) {
                                errMsg = resp.body().getMessage();
                            } else if (resp.errorBody() != null) {
                                errMsg = resp.errorBody().string();
                            }
                        } catch (Exception ex) {
                            // ignore
                        }
                        final String finalErr = errMsg;
                        mainThreadHandler.post(() -> callback.onError(new Exception(finalErr)));
                    }
                } catch (Exception e) {
                    mainThreadHandler.post(() -> callback.onError(e));
                }
            });
        }

        interface SubmitCallback {
            void onSuccess(SubmitQuizResponse res);
            void onError(Exception e);
        }

        void submitQuiz(SubmitQuizRequest request, SubmitCallback callback) {
            executor.execute(() -> {
                try {
                    ApiService api = ApiClient.getClient().create(ApiService.class);
                    retrofit2.Response<SubmitQuizResponse> resp = api.submitQuiz(request).execute();
                    if (resp.isSuccessful() && resp.body() != null && resp.body().isSuccess()) {
                        mainThreadHandler.post(() -> callback.onSuccess(resp.body()));
                    } else {
                        mainThreadHandler.post(() -> callback.onError(new Exception("Failed to submit quiz")));
                    }
                } catch (Exception e) {
                    mainThreadHandler.post(() -> callback.onError(e));
                }
            });
        }

        static class QuizMetadata {
            private final List<String> subjects;
            private final int questionCount;
            private final int durationMinutes;

            QuizMetadata(List<String> subjects, int questionCount, int durationMinutes) {
                this.subjects = subjects;
                this.questionCount = questionCount;
                this.durationMinutes = durationMinutes;
            }

            List<String> getSubjects() {
                return subjects;
            }
        }
    }
}
