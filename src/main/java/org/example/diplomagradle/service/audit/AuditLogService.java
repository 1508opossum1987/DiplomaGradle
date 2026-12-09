package org.example.diplomagradle.service.audit;

import org.example.diplomagradle.datamodel.entity.AuditLog;
import org.example.diplomagradle.datamodel.repository.AuditLogRepository;
import org.example.diplomagradle.service.user.CurrentUserProvider;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

//логика логгирования действий пользователя
public class AuditLogService implements AuditLogServiceInterface {
    private final AuditLogRepository auditLogRepository;
    private final CurrentUserProvider currentUserProvider;

    private final Path logFilePath;
    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public AuditLogService(AuditLogRepository auditLogRepository,
                           CurrentUserProvider currentUserProvider) {
        this.auditLogRepository = auditLogRepository;
        this.currentUserProvider = currentUserProvider;
        try {
            Path logsDir = Paths.get("logs");
            Files.createDirectories(logsDir);
            this.logFilePath = logsDir.resolve("audit.log");
        } catch (IOException e) {
            throw new RuntimeException("Cannot create logs directory", e);
        }
    }

    @Override
    public void log(String action, String entityType, Long entityId, String details) {
        String username = currentUserProvider.getCurrentUserName();
        logForUser(username, action, entityType, entityId, details);
    }

    @Override
    public void logForUser(String username, String action, String entityType, Long entityId, String details) {
        AuditLog entry = new AuditLog();
        entry.setUsername(username);
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setDetails(details);
        entry.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(entry);

        String line = String.format("[%s] username=%s action=%s entityType=%s entityId=%s details=\"%s\"%n",
                entry.getCreatedAt().format(formatter),
                username,
                action,
                entityType,
                entityId != null ? entityId : "null",
                details != null ? details : "");

        try (BufferedWriter writer = Files.newBufferedWriter(logFilePath, StandardCharsets.UTF_8,
                StandardOpenOption.CREATE, StandardOpenOption.APPEND)) {
            writer.write(line);
        } catch (IOException e) {
            //
        }
    }
}
