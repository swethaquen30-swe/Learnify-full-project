package com.example.learnify;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class NotificationAdapter extends RecyclerView.Adapter<NotificationAdapter.NotificationViewHolder> {

    private List<StudentNotification> notificationList;

    public NotificationAdapter(List<StudentNotification> notificationList) {
        this.notificationList = notificationList;
    }

    @NonNull
    @Override
    public NotificationViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_notification, parent, false);
        return new NotificationViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull NotificationViewHolder holder, int position) {
        StudentNotification notification = notificationList.get(position);
        holder.txtNotificationTitle.setText(notification.getTitle());
        holder.txtNotificationMessage.setText(notification.getMessage());
        holder.txtNotificationTimestamp.setText(notification.getCreatedAt());
    }

    @Override
    public int getItemCount() {
        return notificationList != null ? notificationList.size() : 0;
    }

    public static class NotificationViewHolder extends RecyclerView.ViewHolder {
        TextView txtNotificationTitle;
        TextView txtNotificationMessage;
        TextView txtNotificationTimestamp;

        public NotificationViewHolder(@NonNull View itemView) {
            super(itemView);
            txtNotificationTitle = itemView.findViewById(R.id.txtNotificationTitle);
            txtNotificationMessage = itemView.findViewById(R.id.txtNotificationMessage);
            txtNotificationTimestamp = itemView.findViewById(R.id.txtNotificationTimestamp);
        }
    }
}
