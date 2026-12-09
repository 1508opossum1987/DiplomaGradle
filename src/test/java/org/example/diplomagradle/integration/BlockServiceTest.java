package org.example.diplomagradle.integration;

import org.example.diplomagradle.datamodel.entity.Block;
import org.example.diplomagradle.datamodel.entity.Metric;
import org.example.diplomagradle.datamodel.entity.MetricsType;
import org.example.diplomagradle.datamodel.repository.BlockRepository;
import org.example.diplomagradle.datamodel.repository.MetricRepository;
import org.example.diplomagradle.service.block.BlockHasMetricsException;
import org.example.diplomagradle.service.block.BlockServiceInterface;
import org.example.diplomagradle.service.block.DuplicateTitleBlockException;
import org.example.diplomagradle.service.block.EmptyBlocksException;
import org.example.diplomagradle.service.block.InvalidIdBlockException;
import org.example.diplomagradle.service.block.InvalidTitleBlockException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@ExtendWith(SpringExtension.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class BlockServiceTest {
    private final BlockServiceInterface service;
    private final BlockRepository repository;
    private final MetricRepository metricRepository;
    private String testTitle;

    @Autowired
    public BlockServiceTest(BlockServiceInterface service, BlockRepository repository,
                            MetricRepository metricRepository) {
        this.service = service;
        this.repository = repository;
        this.metricRepository = metricRepository;
    }

    @BeforeEach
    void setUp() {
        testTitle = "Тестовый блок";
    }

    @AfterEach
    void tearDown() {
        metricRepository.deleteAll();
        repository.deleteAll();
    }

    //успешный сценарий добавки блока
    @Test
    public void putBlockSuccess() {
        service.putBlock(testTitle);
        Block actual = repository.findByTitle(testTitle).orElseThrow();
        assertEquals(testTitle, actual.getTitle());
        assertNotNull(actual.getId());
    }

    //попытка добавить имя-дубликат
    @Test
    public void putBlockSameTitle() {
        service.putBlock(testTitle);
        try {
            service.putBlock(testTitle);
            fail("Нет ошибки при создании блока с повторяющимся названием");
        } catch (Exception _) {
        }
        assertEquals(1, repository.findAll().size());
    }

    //попытка добавить null
    @Test
    public void putBlockNullTitle() {
        try {
            service.putBlock(null);
            fail("Нет ошибки при создании блока с null названием");
        } catch (Exception _) {
        }
        assertEquals(0, repository.findAll().size());
    }

    //успешное получение всех блоков
    @Test
    public void getAllBlocksSuccess() {
        service.putBlock("Блок 1");
        service.putBlock("Блок 2");
        List<Block> actual = service.getAllBlocks();
        assertEquals(2, actual.size());
    }

    //успешное получение блока по id
    @Test
    public void getBlockByIdSuccess() {
        service.putBlock(testTitle);
        Block saved = repository.findByTitle(testTitle).orElseThrow();
        Block actual = service.getBlockById(saved.getId());
        assertEquals(testTitle, actual.getTitle());
        assertEquals(saved.getId(), actual.getId());
    }

    //попытка получить блок по несуществующему id
    @Test
    public void getBlockByIdNotFound() {
        assertThrows(
                InvalidIdBlockException.class,
                () -> service.getBlockById(99999L)
        );
    }

    //успешное получение блока по названию
    @Test
    public void getBlockByTitleSuccess() {
        service.putBlock(testTitle);
        Block actual = service.getBlockByTitle(testTitle);
        assertEquals(testTitle, actual.getTitle());
    }

    //попытка получить блок по несуществующему названию
    @Test
    public void getBlockByTitleNotFound() {
        assertThrows(
                InvalidTitleBlockException.class,
                () -> service.getBlockByTitle("Нет такого")
        );
    }

    //успешное удаление блока по id
    @WithMockUser(username = "admin", roles = "ADMIN")
    @Test
    public void deleteBlockByIdSuccess() {
        service.putBlock(testTitle);
        Block saved = repository.findByTitle(testTitle).orElseThrow();
        service.deleteBlockById(saved.getId());
        assertTrue(repository.findById(saved.getId()).isEmpty());
    }

    //попытка удалить блок по несуществующему id
    @WithMockUser(username = "admin", roles = "ADMIN")
    @Test
    public void deleteBlockByIdNotFound() {
        assertThrows(
                InvalidIdBlockException.class,
                () -> service.deleteBlockById(99999L)
        );
    }

    //попытка удалить блок, в котором есть показатели
    @WithMockUser(username = "admin", roles = "ADMIN")
    @Test
    public void deleteBlockByIdHasMetrics() {
        service.putBlock(testTitle);
        Block saved = repository.findByTitle(testTitle).orElseThrow();

        Metric metric = new Metric();
        metric.setMetricName("Тестовая метрика");
        metric.setUnit("штук");
        metric.setType(MetricsType.MANUAL);
        metric.setBlock(saved);
        metricRepository.save(metric);

        assertThrows(
                BlockHasMetricsException.class,
                () -> service.deleteBlockById(saved.getId())
        );

        assertTrue(repository.findById(saved.getId()).isPresent());
    }

    //успешное удаление всех блоков
    @WithMockUser(username = "admin", roles = "ADMIN")
    @Test
    public void deleteAllBlocksSuccess() {
        service.putBlock("Блок 1");
        service.putBlock("Блок 2");
        service.deleteAllBlocks();
        assertEquals(0, repository.count());
    }

    //попытка удалить все блоки, когда в них есть записи
    @WithMockUser(username = "admin", roles = "ADMIN")
    @Test
    public void deleteAllBlocksHasMetrics() {
        service.putBlock(testTitle);
        Block saved = repository.findByTitle(testTitle).orElseThrow();

        Metric metric = new Metric();
        metric.setMetricName("Тестовая метрика");
        metric.setUnit("штук");
        metric.setType(MetricsType.MANUAL);
        metric.setBlock(saved);
        metricRepository.save(metric);

        assertThrows(
                BlockHasMetricsException.class,
                () -> service.deleteAllBlocks()
        );

        assertEquals(1, repository.count());
    }
}