package org.example.diplomagradle.service.metric;

import org.example.diplomagradle.datamodel.entity.Block;
import org.example.diplomagradle.datamodel.entity.Metric;
import org.example.diplomagradle.datamodel.entity.MetricsType;
import org.example.diplomagradle.datamodel.repository.MetricRepository;
import org.example.diplomagradle.datamodel.repository.MetricValueRepository;
import org.example.diplomagradle.service.audit.AuditLogServiceInterface;
import org.example.diplomagradle.service.block.BlockServiceInterface;
import org.example.diplomagradle.service.block.InvalidIdBlockException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;


import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

public class MetricServiceTest {
    private MetricRepository metricRepositoryMock;
    private BlockServiceInterface blockServiceInterfaceMock;
    private MetricValueRepository metricValueRepositoryMock;
    private MetricService metricServiceMock;
    private AuditLogServiceInterface auditLogServiceMock;

    @BeforeEach
    void setUp() {
        metricRepositoryMock = Mockito.mock(MetricRepository.class, invocation -> {
            String invocationError = String.format(
                    "method: %s, arguments: %s",
                    invocation.getMethod().getName(),
                    Arrays.toString(invocation.getArguments())
            );
            throw new UnsupportedOperationException(invocationError);
        });

        blockServiceInterfaceMock = Mockito.mock(BlockServiceInterface.class, invocation -> {
            String invocationError = String.format(
                    "method: %s, arguments: %s",
                    invocation.getMethod().getName(),
                    Arrays.toString(invocation.getArguments())
            );
            throw new UnsupportedOperationException(invocationError);
        });

        metricValueRepositoryMock = Mockito.mock(MetricValueRepository.class, invocation -> {
            String invocationError = String.format(
                    "method: %s, arguments: %s",
                    invocation.getMethod().getName(),
                    Arrays.toString(invocation.getArguments())
            );
            throw new UnsupportedOperationException(invocationError);
        });

        auditLogServiceMock = Mockito.mock(AuditLogServiceInterface.class, invocation -> {
            String invocationError = String.format(
                    "method: %s, arguments: %s",
                    invocation.getMethod().getName(),
                    Arrays.toString(invocation.getArguments())
            );
            throw new UnsupportedOperationException(invocationError);
        });

        metricServiceMock = new MetricService(metricRepositoryMock, blockServiceInterfaceMock, metricValueRepositoryMock, auditLogServiceMock);
    }

    //удачное добавление метрик
    @Test
    void addMetricSuccess() {
        MetricValues values = new MetricValues("Травматизм", "случай", MetricsType.MANUAL, 1L, null);
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");
        Block block = new Block(1L);
        Mockito.doReturn(block)
                .when(blockServiceInterfaceMock)
                .getBlockById(1L);

        Metric savedMetric = new Metric();
        savedMetric.setId(100L);
        savedMetric.setMetricName("Травматизм");
        savedMetric.setUnit("случай");
        savedMetric.setType(MetricsType.MANUAL);
        savedMetric.setBlock(block);

        Mockito.doReturn(savedMetric)
                .when(metricRepositoryMock)
                .save(Mockito.any(Metric.class));
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.addMetric(values);

        ArgumentCaptor<Metric> captor = ArgumentCaptor.forClass(Metric.class);
        Mockito.verify(metricRepositoryMock).save(captor.capture());
        Metric saved = captor.getValue();
        assertEquals("Травматизм", saved.getMetricName());
        assertEquals("случай", saved.getUnit());
        assertEquals(MetricsType.MANUAL, saved.getType());
        assertSame(block, saved.getBlock());

        Mockito.verify(auditLogServiceMock).log(
                Mockito.eq("CREATE"),
                Mockito.eq("METRIC"),
                Mockito.eq(100L),
                Mockito.anyString()
        );
    }

    //попытка передачи значений null
    @Test
    void addMetricNullValues() {
        assertThrows(
                InvalidMetricValuesException.class,
                () -> metricServiceMock.addMetric(null)
        );
    }

    //попытка передать имя дубликат
    @Test
    void MetricSameName() {
        MetricValues values = new MetricValues("Травматизм", "случай", MetricsType.MANUAL, 1L, null);
        Mockito.doReturn(Optional.of(new Metric()))
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");
        DuplicateNameMetricException actualException = assertThrows(
                DuplicateNameMetricException.class,
                () -> metricServiceMock.addMetric(values)
        );
        Mockito.verify(metricRepositoryMock, Mockito.never()).save(Mockito.any(Metric.class));
        assertEquals("This name: Травматизм is already exists, please choice other name",
                actualException.getMessage());
    }

    //попытка передать по несуществующему блоку
    @Test
    void addMetricBlockNotFound() {
        MetricValues values = new MetricValues("Травматизм", "случай", MetricsType.MANUAL, 1L, null);
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");
        Mockito.doThrow(new InvalidIdBlockException(1L))
                .when(blockServiceInterfaceMock)
                .getBlockById(1L);
        InvalidIdBlockException actualException = assertThrows(
                InvalidIdBlockException.class,
                () -> metricServiceMock.addMetric(values)
        );
        Mockito.verify(metricRepositoryMock, Mockito.never()).save(Mockito.any(Metric.class));
        assertEquals("This id: 1 isn't found", actualException.getMessage());
    }

    //возврат списка метрик
    @Test
    void getAllMetricsSuccess() {
        Metric m1 = new Metric();
        m1.setId(1L);
        m1.setMetricName("Травматизм");

        Metric m2 = new Metric();
        m2.setId(2L);
        m2.setMetricName("Замечания по ОТ");

        List<Metric> expected = List.of(m1, m2);

        Mockito.doReturn(expected).when(metricRepositoryMock).findAll();

        List<Metric> actual = metricServiceMock.getAllMetrics();

        assertEquals(2, actual.size());
        assertEquals(expected, actual);
        Mockito.verify(metricRepositoryMock).findAll();
    }

    //успешное полуение метрики по Id
    @Test
    void getMetricByIdSuccess() {
        Metric m1 = new Metric();
        m1.setId(1L);
        m1.setMetricName("Травматизм");

        Mockito.doReturn(Optional.of(m1)).when(metricRepositoryMock).findById(1L);

        Metric actual = metricServiceMock.getMetricById(1L);

        assertNotNull(actual);
        assertEquals(1L, actual.getId());
        assertEquals("Травматизм", actual.getMetricName());
        assertSame(m1, actual);

        Mockito.verify(metricRepositoryMock).findById(1L);
    }

    //метрика не найдена по Id
    @Test
    void getMetricByIdNotFound() {
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findById(999L);

        InvalidIdMetricException ex = assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.getMetricById(999L)
        );

        assertNotNull(ex.getMessage());
        assertTrue(ex.getMessage().contains("999"));

        Mockito.verify(metricRepositoryMock).findById(999L);
    }

    //успешно найдено по имени
    @Test
    void getMetricByNameSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMetricName("Травматизм");

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");

        Metric actual = metricServiceMock.getMetricByName("Травматизм");

        assertNotNull(actual);
        assertEquals(1L, actual.getId());
        assertEquals("Травматизм", actual.getMetricName());
        assertSame(metric, actual);

        Mockito.verify(metricRepositoryMock).findByMetricName("Травматизм");
    }

    //попытка поиска по null или empty
    @Test
    void getMetricByNameNullOrEmpty() {
        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.getMetricByName(null)
        );
        Mockito.verify(metricRepositoryMock, Mockito.never())
                .findByMetricName(Mockito.anyString());

        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.getMetricByName("")
        );
        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.getMetricByName("   ")
        );
        Mockito.verify(metricRepositoryMock, Mockito.never())
                .findByMetricName(Mockito.anyString());
    }

    //не найдено
    @Test
    void getMetricByNameNotFound() {
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findByMetricName("Несуществующая");

        InvalidMetricNameException ex = assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.getMetricByName("Несуществующая")
        );

        assertNotNull(ex.getMessage());
        assertTrue(ex.getMessage().contains("Несуществующая"));

        Mockito.verify(metricRepositoryMock).findByMetricName("Несуществующая");
    }

    //успешное удаление по Id
    @Test
    void deleteMetricByIdSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMetricName("Травматизм");

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findById(1L);
        Mockito.doReturn(false)
                .when(metricValueRepositoryMock)
                .existsByMetricId(1L);
        Mockito.doNothing()
                .when(metricRepositoryMock)
                .delete(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.deleteMetricById(1L);

        Mockito.verify(metricValueRepositoryMock).existsByMetricId(1L);
        Mockito.verify(metricRepositoryMock).delete(metric);
        Mockito.verify(auditLogServiceMock).log(
                Mockito.eq("DELETE"),
                Mockito.eq("METRIC"),
                Mockito.eq(1L),
                Mockito.anyString()
        );
    }

    //попытка удаления по несуществующему Id
    @Test
    void deleteMetricByIdNotFound(){
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findById(999L);

        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.deleteMetricById(999L)
        );

        Mockito.verify(metricRepositoryMock, Mockito.never())
                .delete(Mockito.any(Metric.class));
        Mockito.verify(auditLogServiceMock, Mockito.never())
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());
    }

    //попытка удаления метрики, у которой есть значения
    @Test
    void deleteMetricByIdHasValue(){
        Metric metric = new Metric();
        metric.setId(1L);

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findById(1L);
        Mockito.doReturn(true)
                .when(metricValueRepositoryMock)
                .existsByMetricId(1L);

        assertThrows(
                MetricHasMetricValuesException.class,
                () -> metricServiceMock.deleteMetricById(1L)
        );

        Mockito.verify(metricRepositoryMock, Mockito.never())
                .delete(Mockito.any(Metric.class));
    }

    //успешное удаление всех метрик
    @Test
    void deleteAllMetricsSuccess() {
        Metric m1 = new Metric();
        m1.setId(1L);
        Metric m2 = new Metric();
        m2.setId(2L);

        Mockito.doReturn(java.util.List.of(m1, m2))
                .when(metricRepositoryMock)
                .findAll();
        Mockito.doReturn(0L)
                .when(metricValueRepositoryMock)
                .count();
        Mockito.doNothing()
                .when(metricRepositoryMock)
                .deleteAll();
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.deleteAllMetrics();

        Mockito.verify(metricRepositoryMock).deleteAll();
        Mockito.verify(auditLogServiceMock).log(
                Mockito.eq("DELETE"),
                Mockito.eq("METRIC"),
                Mockito.isNull(),
                Mockito.anyString()
        );
    }

    //попытка удаления отсутствующих метрик
    @Test
    void deleteAllMetricsEmpty() {
        Mockito.doReturn(java.util.List.of())
                .when(metricRepositoryMock)
                .findAll();

        assertThrows(
                EmptyMetricsException.class,
                () -> metricServiceMock.deleteAllMetrics()
        );

        Mockito.verify(metricRepositoryMock, Mockito.never()).deleteAll();
    }

    //попытка удаления метрик, имеющих значения
    @Test
    void deleteAllMetricsHasValues() {
        Mockito.doReturn(java.util.List.of(new Metric()))
                .when(metricRepositoryMock)
                .findAll();
        Mockito.doReturn(5L)
                .when(metricValueRepositoryMock)
                .count();

        assertThrows(
                MetricHasMetricValuesException.class,
                () -> metricServiceMock.deleteAllMetrics()
        );

        Mockito.verify(metricRepositoryMock, Mockito.never()).deleteAll();
    }

    //успешное изменение названия метрики по старому названию
    @Test
    void patchMetricNameByNameSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMetricName("Травматизм");

        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findByMetricName("Травмы");
        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");
        Mockito.doReturn(metric)
                .when(metricRepositoryMock)
                .save(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.patchMetricNameByName("Травматизм", "Травмы");

        assertEquals("Травмы", metric.getMetricName());
        Mockito.verify(metricRepositoryMock).save(metric);
        Mockito.verify(auditLogServiceMock).log(
                Mockito.eq("UPDATE"),
                Mockito.eq("METRIC"),
                Mockito.eq(1L),
                Mockito.anyString()
        );
    }

    //попытка изменить название на другое существующее
    @Test
    void patchMetricNameByNameDuplicate() {
        Mockito.doReturn(Optional.of(new Metric()))
                .when(metricRepositoryMock)
                .findByMetricName("Замечания");

        assertThrows(
                DuplicateNameMetricException.class,
                () -> metricServiceMock.patchMetricNameByName("Травматизм", "Замечания")
        );
    }

    //попытка изменить название на null или пустое имя
    @Test
    void patchMetricNameByNameNull() {
        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.patchMetricNameByName(null, "Травмы")
        );
        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.patchMetricNameByName("Травматизм", null)
        );
        assertThrows(
                InvalidMetricNameException.class,
                () -> metricServiceMock.patchMetricNameByName("Травматизм", "")
        );
    }

    //успешное изменение названия метрики по id
    @Test
    void patchMetricNameByIdSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMetricName("Травматизм");

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findById(1L);
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findByMetricName("Травмы");
        Mockito.doReturn(metric)
                .when(metricRepositoryMock)
                .save(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.patchMetricNameById(1L, "Травмы");

        assertEquals("Травмы", metric.getMetricName());
        Mockito.verify(metricRepositoryMock).save(metric);
    }

    //попытка изменить название метрики по несуществующему Id
    @Test
    void patchMetricNameByIdNotFound() {
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findById(999L);

        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricNameById(999L, "Травмы")
        );
    }

    //успешное изменение единицы измерения показателя по названию
    @Test
    void patchMetricUnitByNameSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMetricName("Травматизм");
        metric.setUnit("случай");

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findByMetricName("Травматизм");
        Mockito.doReturn(metric)
                .when(metricRepositoryMock)
                .save(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.patchMetricUnitByName("Травматизм", "штук");

        assertEquals("штук", metric.getUnit());
        Mockito.verify(metricRepositoryMock).save(metric);
    }

    //попытка изменить единицу измерения на null/пустую
    @Test
    void patchMetricUnitByNameNullUnit() {
        assertThrows(
                InvalidUnitMetricException.class,
                () -> metricServiceMock.patchMetricUnitByName("Травматизм", null)
        );
        assertThrows(
                InvalidUnitMetricException.class,
                () -> metricServiceMock.patchMetricUnitByName("Травматизм", "")
        );
    }

    //успешное изменение единицы измерения показателя по id
    @Test
    void patchMetricUnitByIdSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setUnit("случай");

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findById(1L);
        Mockito.doReturn(metric)
                .when(metricRepositoryMock)
                .save(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.patchMetricUnitById(1L, "штук");

        assertEquals("штук", metric.getUnit());
        Mockito.verify(metricRepositoryMock).save(metric);
    }

    //попытка изменить единицу измерения у ненайднного по Id показателя
    @Test
    void patchMetricUnitByIdNotFound() {
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findById(999L);

        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricUnitById(999L, "штук")
        );
    }

    //попытка изменить единицу измерения показателя по id на null
    @Test
    void patchMetricUnitByIdNullUnit() {
        assertThrows(
                InvalidUnitMetricException.class,
                () -> metricServiceMock.patchMetricUnitById(1L, null)
        );
    }

    //успешное получение показателей по названию блока
    @Test
    void getMetricByTitleBlockSuccess() {
        Block block = new Block();
        block.setId(5L);
        block.setTitle("Безопасность");

        Metric m1 = new Metric();
        m1.setId(1L);
        Metric m2 = new Metric();
        m2.setId(2L);

        Mockito.doReturn(block)
                .when(blockServiceInterfaceMock)
                .getBlockByTitle("Безопасность");
        Mockito.doReturn(List.of(m1, m2))
                .when(metricRepositoryMock)
                .findByBlockId(5L);

        List<Metric> actual = metricServiceMock.getMetricByTitleBlock("Безопасность");

        assertEquals(2, actual.size());
        Mockito.verify(metricRepositoryMock).findByBlockId(5L);
    }

    //попытка получить показатели блока, в котором их нет
    @Test
    void getMetricByTitleBlockNotFoundMetrics() {
        Block block = new Block();
        block.setId(5L);
        block.setTitle("Безопасность");

        Mockito.doReturn(block)
                .when(blockServiceInterfaceMock)
                .getBlockByTitle("Безопасность");
        Mockito.doReturn(List.of())
                .when(metricRepositoryMock)
                .findByBlockId(5L);

        assertThrows(
                EmptyMetricsException.class,
                () -> metricServiceMock.getMetricByTitleBlock("Безопасность")
        );
    }

    //успешное изменение границ min/max показателя
    @Test
    void patchMetricMinMaxByIdSuccess() {
        Metric metric = new Metric();
        metric.setId(1L);
        metric.setMinValue(new BigDecimal("0"));
        metric.setMaxValue(new BigDecimal("100"));

        Mockito.doReturn(Optional.of(metric))
                .when(metricRepositoryMock)
                .findById(1L);
        Mockito.doReturn(metric)
                .when(metricRepositoryMock)
                .save(metric);
        Mockito.doNothing()
                .when(auditLogServiceMock)
                .log(Mockito.anyString(), Mockito.anyString(), Mockito.any(), Mockito.anyString());

        metricServiceMock.patchMetricMinMaxById(1L,
                new BigDecimal("5"),
                new BigDecimal("200"));

        assertEquals(new java.math.BigDecimal("5"), metric.getMinValue());
        assertEquals(new java.math.BigDecimal("200"), metric.getMaxValue());
        Mockito.verify(metricRepositoryMock).save(metric);
    }

    //попытка изменить границы с невалидным id показателя
    @Test
    void patchMetricMinMaxByIdInvalidId() {
        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricMinMaxById(null,
                        BigDecimal.ZERO, BigDecimal.TEN)
        );
        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricMinMaxById(0L,
                        BigDecimal.ZERO, BigDecimal.TEN)
        );
        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricMinMaxById(-5L,
                        BigDecimal.ZERO, BigDecimal.TEN)
        );
    }

    //попытка изменения границ у ненайденному по Id показателю
    @Test
    void patchMetricMinMaxByIdNotFoundMetric() {
        Mockito.doReturn(Optional.empty())
                .when(metricRepositoryMock)
                .findById(999L);

        assertThrows(
                InvalidIdMetricException.class,
                () -> metricServiceMock.patchMetricMinMaxById(999L,
                        BigDecimal.ZERO, BigDecimal.TEN)
        );
    }
}