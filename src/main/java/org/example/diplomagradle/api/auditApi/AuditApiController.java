package org.example.diplomagradle.api.auditApi;

import org.example.diplomagradle.datamodel.entity.AuditLog;
import org.example.diplomagradle.datamodel.repository.AuditLogRepository;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

//контроллер для обработки запросов логгирования
@RestController
@RequestMapping("api/audit")
public class AuditApiController {
    private final AuditLogRepository auditLogRepository;

    public AuditApiController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @GetMapping
    public List<AuditLog> getAll() {
        return auditLogRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }
}