package com.example.learnify;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class GetMessagesResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("messages")
    private List<Message> messages;

    public boolean isSuccess() { return success; }
    public List<Message> getMessages() { return messages; }

    public static class Message {
        @SerializedName("message_id")
        private int messageId;

        @SerializedName("sender_role")
        private String senderRole;

        @SerializedName("message")
        private String message;

        @SerializedName("recipient_role")
        private String recipientRole;

        @SerializedName("recipient_id")
        private Integer recipientId;

        @SerializedName("created_at")
        private String createdAt;

        public int getMessageId() { return messageId; }
        public String getSenderRole() { return senderRole; }
        public String getMessage() { return message; }
        public String getRecipientRole() { return recipientRole; }
        public Integer getRecipientId() { return recipientId; }
        public String getCreatedAt() { return createdAt; }
    }
}