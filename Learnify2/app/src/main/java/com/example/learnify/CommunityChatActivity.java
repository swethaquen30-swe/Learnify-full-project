package com.example.learnify;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class CommunityChatActivity extends AppCompatActivity {

    private RecyclerView recyclerChat;
    private ChatAdapter chatAdapter;
    private List<ChatMessage> messageList;

    private String role; // ALWAYS: STUDENT / STAFF

    private Handler pollHandler;
    private Runnable pollRunnable;
    private boolean isPolling = false;
    // simple backoff to avoid rapid crashes/requests when server is down
    private int pollFailureCount = 0;
    private static final int POLL_FAILURE_LIMIT = 6;

    // ================= ROLE NORMALIZER =================
    private String normalizeRole(String role) {
        if (role == null) return "STUDENT";
        role = role.trim().toUpperCase();
        return role.equals("STAFF") ? "STAFF" : "STUDENT";
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_community_chat);

        // ================= ROLE =================
        // Prefer explicit intent extra; fallback to saved role in prefs for reliable behavior
        String intentRole = getIntent().getStringExtra("ROLE");
        role = normalizeRole(intentRole);
        if (intentRole == null || intentRole.trim().isEmpty()) {
            String savedRole = getSharedPreferences("learnify_prefs", MODE_PRIVATE).getString("role", null);
            if (savedRole != null && !savedRole.trim().isEmpty()) {
                role = normalizeRole(savedRole);
            }
        }

        // ================= BACK =================
        findViewById(R.id.btnBack).setOnClickListener(v -> {
            finish();
        });

        // ================= CHAT UI =================
        recyclerChat = findViewById(R.id.recyclerChat);
        recyclerChat.setLayoutManager(new LinearLayoutManager(this));

        messageList = new ArrayList<>();
        chatAdapter = new ChatAdapter(messageList);
        recyclerChat.setAdapter(chatAdapter);

        loadMessages();

        // ================= POLLING =================
        pollHandler = new Handler(Looper.getMainLooper());
        pollRunnable = () -> {
            // Don't continue scheduling if we've hit the failure limit
            if (pollFailureCount >= POLL_FAILURE_LIMIT) {
                android.util.Log.w("CommunityChat", "Stopped polling after " + pollFailureCount + " failures");
                isPolling = false;
                return;
            }
            loadMessages();
            pollHandler.postDelayed(pollRunnable, 4000);
        };
        startPolling();

        // ================= SEND =================
        View btnSend = findViewById(R.id.btnSend);
        EditText edtMessage = findViewById(R.id.editMessage);

        btnSend.setOnClickListener(v -> {
            String text = edtMessage.getText().toString().trim();
            if (text.isEmpty()) return;

            btnSend.setEnabled(false);
            sendMessage(text, edtMessage, btnSend);
        });

        // ================= BOTTOM NAV =================
        BottomNavigationView nav = findViewById(R.id.bottom_navigation);
        nav.getMenu().clear();

        if (role.equals("STAFF")) {
            nav.inflateMenu(R.menu.staff_bottom_nav_menu);
            nav.setSelectedItemId(R.id.nav_staff_chat);
        } else {
            nav.inflateMenu(R.menu.student_bottom_nav_menu);
            nav.setSelectedItemId(R.id.nav_community);
        }

        nav.setOnItemSelectedListener(item -> {
            int id = item.getItemId();

            if (role.equals("STAFF")) {
                if (id == R.id.nav_staff_home) {
                    finish();
                    return true;
                } else if (id == R.id.nav_staff_chat) {
                    return true;
                } else if (id == R.id.nav_staff_profile) {
                    startActivity(new Intent(this, StaffProfileActivity.class));
                    finish();
                    return true;
                }
            } else {
                if (id == R.id.nav_home) {
                    startActivity(new Intent(this, StudentDashboardActivity.class));
                    finish();
                    return true;
                } else if (id == R.id.nav_ai_quiz) {
                    startActivity(new Intent(this, AiQuizActivity.class));
                    finish();
                    return true;
                } else if (id == R.id.nav_community) {
                    return true;
                } else if (id == R.id.nav_profile) {
                    startActivity(new Intent(this, StudentProfileActivity.class));
                    finish();
                    return true;
                }
            }
            return false;
        });
    }

    // ================= LOAD MESSAGES =================
    private void loadMessages() {
        int userId = getSharedPreferences("learnify_prefs", MODE_PRIVATE)
                .getInt("user_id", -1);

        android.util.Log.d("CommunityChat", "loadMessages: userId=" + userId + " role=" + role);
        if (userId <= 0) {
            android.util.Log.w("CommunityChat", "loadMessages: no logged-in user (userId <= 0)");
            return;
        }

        ApiService api = ApiClient.getClient().create(ApiService.class);
        retrofit2.Call<GetMessagesResponse> msgsCall = api.getMessages(userId, role);
        // Log request URL for debugging
        try {
            android.util.Log.d("CommunityChat", "loading messages from: " + msgsCall.request().url());
        } catch (Exception ignored) {}

        msgsCall.enqueue(new retrofit2.Callback<GetMessagesResponse>() {
            @Override
            public void onResponse(retrofit2.Call<GetMessagesResponse> call,
                                   retrofit2.Response<GetMessagesResponse> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                        // reset failure counter on success
                        pollFailureCount = 0;

                        List<GetMessagesResponse.Message> serverMessages = response.body().getMessages();
                        if (serverMessages == null) {
                            return;
                        }

                        boolean newMessagesAdded = false;

                        Set<Integer> existingMessageIds = new HashSet<>();
                        for (ChatMessage msg : messageList) {
                            existingMessageIds.add(msg.id);
                        }

                        List<ChatMessage> newMessages = new ArrayList<>();
                        for (GetMessagesResponse.Message m : serverMessages) {
                            int mid = m != null ? m.getMessageId() : -1;
                            if (mid <= 0) continue; // skip invalid

                            if (!existingMessageIds.contains(mid)) {
                                boolean isStudent = "STUDENT".equals(m.getSenderRole());
                                String msgText = m.getMessage() != null ? m.getMessage() : "";
                                String timeText = m.getCreatedAt() != null ? m.getCreatedAt() : "";
                                newMessages.add(new ChatMessage(mid, msgText, timeText, isStudent));
                                newMessagesAdded = true;
                            }
                        }

                        if (newMessagesAdded) {
                            // ensure UI updates run on main thread
                            runOnUiThread(() -> {
                                messageList.addAll(newMessages);
                                java.util.Collections.sort(messageList, new java.util.Comparator<ChatMessage>() {
                                    @Override
                                    public int compare(ChatMessage o1, ChatMessage o2) {
                                        return Integer.compare(o1.id, o2.id);
                                    }
                                });

                                chatAdapter.notifyDataSetChanged();
                                if (!messageList.isEmpty()) {
                                    recyclerChat.scrollToPosition(messageList.size() - 1);
                                }
                            });
                        }
                    } else {
                        // server error - increment failure counter
                        pollFailureCount++;
                        // Log response for debugging
                        try {
                            String err = response.errorBody() != null ? response.errorBody().string() : "";
                            android.util.Log.e("CommunityChat", "loadMessages failed: " + response.code() + " " + err);
                        } catch (Exception ex) {
                            android.util.Log.e("CommunityChat", "loadMessages parse error", ex);
                        }

                        if (!isPolling) {
                            Toast.makeText(CommunityChatActivity.this,
                                    "Failed to load messages (server)", Toast.LENGTH_SHORT).show();
                        }
                    }
                } catch (Exception ex) {
                    android.util.Log.e("CommunityChat", "loadMessages processing error", ex);
                    pollFailureCount++;
                }
            }

            @Override
            public void onFailure(retrofit2.Call<GetMessagesResponse> call, Throwable t) {
                android.util.Log.e("CommunityChat", "loadMessages onFailure", t);
                pollFailureCount++;
                if (!isPolling) {
                    Toast.makeText(CommunityChatActivity.this,
                            "Failed to load messages (network)", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    // ================= SEND MESSAGE =================
    private void sendMessage(String text, EditText edt, View btnSend) {
        int userId = getSharedPreferences("learnify_prefs", MODE_PRIVATE)
                .getInt("user_id", -1);

        if (userId <= 0) {
            btnSend.setEnabled(true);
            Toast.makeText(this, "Login required", Toast.LENGTH_SHORT).show();
            return;
        }

        String senderRole = normalizeRole(role);
        String recipientRole = senderRole.equals("STAFF") ? "STUDENT" : "STAFF";

        // Normalize sender role and build request (ensure uppercase)
        SendMessageRequest req = new SendMessageRequest(
                userId,
                senderRole,
                text,
                recipientRole,
                null
        );

        ApiClient.getClient().create(ApiService.class)
                .sendMessage(req)
                .enqueue(new retrofit2.Callback<GenericResponse>() {
                    @Override
                    public void onResponse(retrofit2.Call<GenericResponse> call,
                                           retrofit2.Response<GenericResponse> response) {

                        try {
                            btnSend.setEnabled(true);

                            if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                                edt.setText("");
                                // reset failure counter when a send succeeds
                                pollFailureCount = 0;
                                // If server returned the inserted message, append it immediately for responsiveness
                                if (response.body().getInserted() != null) {
                                    GenericResponse.Inserted ins = response.body().getInserted();
                                    final ChatMessage cm = new ChatMessage(ins.getMessageId(), ins.getMessage() != null ? ins.getMessage() : "", ins.getCreatedAt() != null ? ins.getCreatedAt() : "", "STUDENT".equals(ins.getSenderRole()));
                                    runOnUiThread(() -> {
                                        messageList.add(cm);
                                        java.util.Collections.sort(messageList, (o1, o2) -> Integer.compare(o1.id, o2.id));
                                        chatAdapter.notifyDataSetChanged();
                                        recyclerChat.scrollToPosition(messageList.size() - 1);
                                    });
                                } else {
                                    loadMessages();
                                }
                            } else {
                                // try to log server error
                                try {
                                    String err = response.errorBody() != null ? response.errorBody().string() : "";
                                    android.util.Log.e("CommunityChat", "sendMessage failed: " + response.code() + " " + err);
                                } catch (Exception ex) {
                                    android.util.Log.e("CommunityChat", "sendMessage parse error", ex);
                                }
                                String msg = (response.body() != null && response.body().getMessage() != null) ? response.body().getMessage() : "Message failed";
                                Toast.makeText(CommunityChatActivity.this,
                                        msg, Toast.LENGTH_SHORT).show();
                                pollFailureCount++;
                            }
                        } catch (Exception ex) {
                            android.util.Log.e("CommunityChat", "sendMessage processing error", ex);
                            btnSend.setEnabled(true);
                            pollFailureCount++;
                        }
                    }

                    @Override
                    public void onFailure(retrofit2.Call<GenericResponse> call, Throwable t) {
                        btnSend.setEnabled(true);
                        android.util.Log.e("CommunityChat", "sendMessage onFailure", t);
                        Toast.makeText(CommunityChatActivity.this,
                                "Send failed (network)", Toast.LENGTH_SHORT).show();
                    }
                });
    }

    @Override
    protected void onResume() {
        super.onResume();
        startPolling();
    }

    @Override
    protected void onPause() {
        stopPolling();
        super.onPause();
    }

    private void startPolling() {
        if (!isPolling) {
            isPolling = true;
            pollHandler.postDelayed(pollRunnable, 4000);
        }
    }

    private void stopPolling() {
        isPolling = false;
        pollHandler.removeCallbacks(pollRunnable);
    }

    // ================= MODELS =================
    private static class ChatMessage {
        int id;
        String message, time;
        boolean isStudent;

        ChatMessage(int id, String m, String t, boolean s) {
            this.id = id;
            message = m;
            time = t;
            isStudent = s;
        }
    }

    private static class ChatAdapter extends RecyclerView.Adapter<ChatAdapter.Holder> {

        private final List<ChatMessage> list;

        ChatAdapter(List<ChatMessage> l) {
            list = l;
        }

        @Override
        public int getItemViewType(int pos) {
            return list.get(pos).isStudent ? 1 : 0;
        }

        @NonNull
        @Override
        public Holder onCreateViewHolder(@NonNull ViewGroup p, int t) {
            View v = LayoutInflater.from(p.getContext())
                    .inflate(t == 1 ? R.layout.item_chat_student : R.layout.item_chat_assistant, p, false);
            return new Holder(v);
        }

        @Override
        public void onBindViewHolder(@NonNull Holder h, int pos) {
            ChatMessage m = list.get(pos);
            h.msg.setText(m.message);
            h.time.setText(m.time);
        }

        @Override
        public int getItemCount() {
            return list.size();
        }

        static class Holder extends RecyclerView.ViewHolder {
            TextView msg, time;

            Holder(View v) {
                super(v);
                msg = v.findViewById(R.id.txtMessage);
                time = v.findViewById(R.id.txtTimestamp);
            }
        }
    }
}
