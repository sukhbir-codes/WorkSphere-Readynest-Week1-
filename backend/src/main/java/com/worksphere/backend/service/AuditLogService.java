package com.worksphere.backend.service;

import com.worksphere.backend.model.AuditLog;
import com.worksphere.backend.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(String actorEmail, String action, String entityType, Long entityId, String details) {
        auditLogRepository.save(new AuditLog(actorEmail, action, entityType, entityId, details));
    }

    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }
}