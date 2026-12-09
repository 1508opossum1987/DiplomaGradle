package org.example.diplomagradle.service.block;

import org.example.diplomagradle.datamodel.entity.Block;
import org.example.diplomagradle.datamodel.entity.BlockView;
import org.example.diplomagradle.datamodel.repository.BlockRepository;
import org.example.diplomagradle.datamodel.repository.BlockViewRepository;
import org.example.diplomagradle.datamodel.repository.MetricRepository;
import org.example.diplomagradle.datamodel.repository.RoleRepository;
import org.example.diplomagradle.service.audit.AuditLogServiceInterface;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

//операции с блоками показателей
public class BlockService implements BlockServiceInterface{
    private final BlockRepository blockRepository;
    private final MetricRepository metricRepository;
    private final BlockViewRepository blockViewRepository;
    private final RoleRepository roleRepository;
    private final AuditLogServiceInterface auditLogService;

    public BlockService (BlockRepository blockRepository,
                         MetricRepository metricRepository,
                         BlockViewRepository blockViewRepository,
                         RoleRepository roleRepository,
                         AuditLogServiceInterface auditLogService){
        this.blockRepository = blockRepository;
        this.metricRepository = metricRepository;
        this.blockViewRepository = blockViewRepository;
        this.roleRepository = roleRepository;
        this.auditLogService = auditLogService;
    }

    //добавление блока показателей
    @Override
    public void putBlock(String title){
        if (title == null || title.trim().isEmpty()) {
            throw new InvalidTitleBlockException(title);
        }
        if (blockRepository.existsByTitle(title)) {
            throw new DuplicateTitleBlockException(title);
        }
        Block block = new Block();
        block.setTitle(title);
        Block savedBlock = blockRepository.save(block);

        roleRepository.findRoleByName("DIRECTOR").ifPresent(role -> {
            BlockView view = new BlockView();
            view.setBlock(savedBlock);
            view.setRole(role);
            blockViewRepository.save(view);
        });

        auditLogService.log("CREATE", "BLOCK", savedBlock.getId(),
                String.format("title=%s", savedBlock.getTitle()));
    }

    //получить все блоки
    @Override
    public List<Block> getAllBlocks() {
        if (blockRepository.findAll().isEmpty()){
            throw new EmptyBlocksException();
        } else
            return blockRepository.findAll();
    }

    //получить блок по id
    @Override
    public Block getBlockById(Long id){
        Optional<Block> blocks = blockRepository.findById(id);
        if (blocks.isEmpty()) {
            throw new InvalidIdBlockException(id);
        }
        return blocks.get();
    }

    //удалить блок по номеру (id)
    @Transactional
    @Override
    public void deleteBlockById(Long id) {
        Block block = getBlockById(id);
        if (metricRepository.existsByBlockId(id)) {
            throw new BlockHasMetricsException(id);
        }
        blockViewRepository.deleteByBlockId(id);
        blockRepository.delete(block);

        auditLogService.log("DELETE", "BLOCK", id,
                String.format("deleted block title=%s", block.getTitle()));
    }

    //удаление всех блоков
    @Override
    public void deleteAllBlocks(){
        if (!(metricRepository.count() == 0)){
            throw new BlockHasMetricsException();
        }
        if (blockRepository.findAll().isEmpty()){
            throw new EmptyBlocksException();
        }
        blockRepository.deleteAll();

        auditLogService.log("DELETE", "BLOCK", null, "deleted all blocks");
    }

    //получить блок по title
    @Override
    public Block getBlockByTitle(String title) {
        if (title == null || title.trim().isEmpty()) {
            throw new InvalidTitleBlockException(title);
        }
        Optional<Block> block = blockRepository.findByTitle(title);
        if (block.isEmpty()) {
            throw new InvalidTitleBlockException(title);
        }
        return block.get();
    }
}