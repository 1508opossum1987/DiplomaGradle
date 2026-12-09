package org.example.diplomagradle.service.audit;

//интерфейс логгирования действий пользователя
public interface AuditLogServiceInterface {
    void log(String action, String entityType, Long entityId, String details);
    void logForUser(String username, String action, String entityType, Long entityId, String details);
}