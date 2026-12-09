INSERT INTO t_block_view (f_role_id, f_block_id)
SELECT r.id, b.id
FROM t_role r
         CROSS JOIN t_block b
WHERE r.f_name = 'DIRECTOR'
  AND NOT EXISTS (
    SELECT 1 FROM t_block_view bv
    WHERE bv.f_role_id = r.id AND bv.f_block_id = b.id
);