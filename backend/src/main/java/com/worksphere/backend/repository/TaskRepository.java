package com.worksphere.backend.repository; // match your base package

import com.worksphere.backend.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
}