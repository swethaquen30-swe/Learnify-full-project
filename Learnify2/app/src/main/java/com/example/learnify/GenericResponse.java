package com.example.learnify;

import com.google.gson.annotations.SerializedName;

public class GenericResponse {
    @SerializedName("success")
    private boolean success;

    @SerializedName("message")
    private String message;

    @SerializedName("inserted")
    private Inserted inserted;

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Inserted getInserted() { return inserted; }

    public static class Inserted {
        @SerializedName("message_id")
        private int messageId;

        @SerializedName("sender_id")
        private int senderId;

        @SerializedName("sender_role")
        private String senderRole;

        @SerializedName("recipient_role")
        private String recipientRole;

        @SerializedName("recipient_id")
        private Integer recipientId;

        @SerializedName("message")
        private String message;

        @SerializedName("created_at")
        private String createdAt;

        public int getMessageId() { return messageId; }
        public int getSenderId() { return senderId; }
        public String getSenderRole() { return senderRole; }
        public String getRecipientRole() { return recipientRole; }
        public Integer getRecipientId() { return recipientId; }
        public String getMessage() { return message; }
        public String getCreatedAt() { return createdAt; }
    }
}