package com.worksphere.backend.repository;

import com.worksphere.backend.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssignedToIdOrderByCreatedAtDesc(Long memberId);
    List<Task> findAllByOrderByCreatedAtDesc();
}