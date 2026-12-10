package org.example.diplomagradle.datamodel.repository;

import org.example.diplomagradle.datamodel.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

//репозиторий для связи с БД логов
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
