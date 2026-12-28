package com.example.learnify;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class EventsAdapter extends RecyclerView.Adapter<EventsAdapter.EventViewHolder> {

    private List<Event> eventList;
    private Context context;
    private OnItemClickListener listener;

    public interface OnItemClickListener {
        void onDeleteClick(int position);
    }

    public void setOnItemClickListener(OnItemClickListener listener) {
        this.listener = listener;
    }

    public EventsAdapter(Context context, List<Event> eventList) {
        this.context = context;
        this.eventList = eventList;
    }

    @NonNull
    @Override
    public EventViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_event, parent, false);
        return new EventViewHolder(view, listener);
    }

    @Override
    public void onBindViewHolder(@NonNull EventViewHolder holder, int position) {
        Event event = eventList.get(position);
        holder.txtEventTitle.setText(event.getTitle());
        String date = event.getEventDate() != null ? event.getEventDate() : "";
        String desc = event.getDescription() != null ? event.getDescription() : "";
        holder.txtEventDate.setText(date + (desc.isEmpty() ? "" : " • " + desc));
        holder.chipEventType.setText(event.getType());

        if (event.getType().equals("Holiday")) {
            holder.cardRoot.setCardBackgroundColor(ContextCompat.getColor(context, R.color.holiday_card_bg));
            holder.chipEventType.setBackgroundResource(R.drawable.bg_holiday_chip);
        } else {
            holder.cardRoot.setCardBackgroundColor(ContextCompat.getColor(context, R.color.event_card_bg));
            holder.chipEventType.setBackgroundResource(R.drawable.bg_event_chip);
        }
    }

    @Override
    public int getItemCount() {
        return eventList.size();
    }

    public static class EventViewHolder extends RecyclerView.ViewHolder {
        CardView cardRoot;
        TextView txtEventTitle, txtEventDate, chipEventType;
        ImageButton btnDelete;

        public EventViewHolder(@NonNull View itemView, final OnItemClickListener listener) {
            super(itemView);
            cardRoot = itemView.findViewById(R.id.card_root);
            txtEventTitle = itemView.findViewById(R.id.txtEventTitle);
            txtEventDate = itemView.findViewById(R.id.txtEventDate);
            chipEventType = itemView.findViewById(R.id.chipEventType);
            btnDelete = itemView.findViewById(R.id.btnDelete);

            btnDelete.setOnClickListener(v -> {
                if (listener != null) {
                    int position = getAdapterPosition();
                    if (position != RecyclerView.NO_POSITION) {
                        listener.onDeleteClick(position);
                    }
                }
            });
        }
    }
}
