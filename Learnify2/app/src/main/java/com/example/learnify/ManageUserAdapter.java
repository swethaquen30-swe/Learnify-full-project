package com.example.learnify;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class ManageUserAdapter extends RecyclerView.Adapter<ManageUserAdapter.UserViewHolder> {

    private List<User> userList;

    public ManageUserAdapter(List<User> userList) {
        this.userList = userList;
    }

    @NonNull
    @Override
    public UserViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_user, parent, false);
        return new UserViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull UserViewHolder holder, int position) {
        User user = userList.get(position);
        holder.txtName.setText(user.getFullName());

        String role = user.getRole() != null ? user.getRole() : "";
        if (role.equalsIgnoreCase("Staff") && user.getSubject() != null && !user.getSubject().isEmpty()) {
            holder.txtSubject.setText("Subject: " + user.getSubject());
        } else if (role.equalsIgnoreCase("Student") && user.getClassName() != null && !user.getClassName().isEmpty()) {
            holder.txtSubject.setText("Class: " + user.getClassName());
        } else if (!role.isEmpty()) {
            holder.txtSubject.setText(role);
        } else {
            holder.txtSubject.setText("");
        }

        // Optionally show phone under subject
        holder.txtPhone.setText(user.getPhone() != null ? user.getPhone() : "");
    }

    @Override
    public int getItemCount() {
        return userList != null ? userList.size() : 0;
    }

    public static class UserViewHolder extends RecyclerView.ViewHolder {
        TextView txtName;
        TextView txtSubject;
        TextView txtPhone;

        public UserViewHolder(@NonNull View itemView) {
            super(itemView);
            txtName = itemView.findViewById(R.id.txtName);
            txtSubject = itemView.findViewById(R.id.txtSubject);
            txtPhone = itemView.findViewById(R.id.txtPhone);
        }
    }
}
