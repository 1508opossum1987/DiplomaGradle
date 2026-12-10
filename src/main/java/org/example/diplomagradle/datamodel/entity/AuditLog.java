package org.example.diplomagradle.datamodel.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

//сущность лога
@Entity
@Table(name = "t_audit_log")
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "f_id")
    private Long id;

    //имя юзера
    @Column(name = "f_username", nullable = false)
    private String username;

    //действие
    @Column(name = "f_action", nullable = false)
    private String action;

    //тип сущности
    @Column(name = "f_entity_type", nullable = false)
    private String entityType;

    //Id сущности
    @Column(name = "f_entity_id")
    private Long entityId;

    //детали
    @Column(name = "f_details")
    private String details;

    //дата и время изменения
    @Column(name = "f_created_at", nullable = false)
    private LocalDateTime createdAt;

    public AuditLog() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public Long getEntityId() {
        return entityId;
    }

    public void setEntityId(Long entityId) {
        this.entityId = entityId;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}