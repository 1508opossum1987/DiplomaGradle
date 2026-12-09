CREATE TABLE t_audit_log
(
    f_id          BIGSERIAL PRIMARY KEY,
    f_username    VARCHAR(100) NOT NULL,
    f_action      VARCHAR(50)  NOT NULL,
    f_entity_type VARCHAR(50)  NOT NULL,
    f_entity_id   BIGINT,
    f_details     TEXT,
    f_created_at  TIMESTAMP    NOT NULL
);

CREATE INDEX idx_audit_log_created_at ON t_audit_log (f_created_at DESC);
CREATE INDEX idx_audit_log_username ON t_audit_log (f_username);