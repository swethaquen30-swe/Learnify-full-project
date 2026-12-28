package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

// --- FINAL ATTEMPT: This is the one and only AnnouncementsAdapter class. ---
public class AnnouncementsAdapter extends RecyclerView.Adapter<AnnouncementsAdapter.AnnouncementViewHolder> {

    private List<Announcement> announcementList;
    private Context context;

    public AnnouncementsAdapter(Context context, List<Announcement> announcementList) {
        this.context = context;
        this.announcementList = announcementList;
    }

    @NonNull
    @Override
    public AnnouncementViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_announcement, parent, false);
        return new AnnouncementViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull AnnouncementViewHolder holder, int position) {
        Announcement announcement = announcementList.get(position);
        holder.title.setText(announcement.getTitle());
        holder.message.setText(announcement.getMessage());
        holder.audience.setText(announcement.getAudienceTag());
        holder.date.setText(announcement.getDate());

        switch (announcement.getAudienceTag().toLowerCase()) {
            case "staff":
                holder.audience.setBackgroundResource(R.drawable.bg_tag_staff);
                holder.audience.setTextColor(ContextCompat.getColor(context, R.color.fee_paid_text));
                break;
            case "students":
                holder.audience.setBackgroundResource(R.drawable.bg_tag_students);
                holder.audience.setTextColor(ContextCompat.getColor(context, R.color.fee_pending_text));
                break;
            default:
                holder.audience.setBackgroundResource(R.drawable.bg_tag_all);
                holder.audience.setTextColor(ContextCompat.getColor(context, R.color.learnify_purple));
                break;
        }
    }

    @Override
    public int getItemCount() {
        return announcementList.size();
    }

    public static class AnnouncementViewHolder extends RecyclerView.ViewHolder {
        TextView title, message, audience, date;

        public AnnouncementViewHolder(@NonNull View itemView) {
            super(itemView);
            title = itemView.findViewById(R.id.txtAnnouncementTitle);
            message = itemView.findViewById(R.id.txtAnnouncementMessage);
            audience = itemView.findViewById(R.id.txtAudienceTag);
            date = itemView.findViewById(R.id.txtAnnouncementDate);
        }
    }
}
