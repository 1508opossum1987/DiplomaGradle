package org.example.diplomagradle.service.metric;

import org.example.diplomagradle.datamodel.entity.Block;
import org.example.diplomagradle.datamodel.entity.Metric;
import org.example.diplomagradle.datamodel.repository.MetricRepository;
import org.example.diplomagradle.datamodel.repository.MetricValueRepository;
import org.example.diplomagradle.service.audit.AuditLogServiceInterface;
import org.example.diplomagradle.service.block.BlockServiceInterface;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

//операции с сущностью Metric - показателями
public class MetricService implements MetricServiceInterface {
    private final MetricRepository metricRepository;

    private final MetricValueRepository metricValueRepository;

    private final BlockServiceInterface blockServiceInterface;

    private final AuditLogServiceInterface auditLogService;

    public MetricService(MetricRepository metricRepository,
                         BlockServiceInterface blockServiceInterface,
                         MetricValueRepository metricValueRepository,
                         AuditLogServiceInterface auditLogService) {
        this.metricRepository = metricRepository;
        this.blockServiceInterface = blockServiceInterface;
        this.metricValueRepository = metricValueRepository;
        this.auditLogService = auditLogService;
    }

    //добавить показатель
    @Override
    public void addMetric(MetricValues values) {
        if (values == null){
            throw new InvalidMetricValuesException(null, "values is empty");
        }

        if(metricRepository.findByMetricName(values.metricName()).isPresent()){
            throw new DuplicateNameMetricException(values.metricName());
        }

        Block block = blockServiceInterface.getBlockById(values.blockId());

        Metric metric = new Metric();

        metric.setMetricName(values.metricName());
        metric.setUnit(values.unit());
        metric.setType(values.type());
        metric.setBlock(block);

        Metric savedMetric = metricRepository.save(metric);

        auditLogService.log("CREATE", "METRIC", savedMetric.getId(),
                String.format("name=%s, unit=%s, type=%s, blockId=%d",
                        savedMetric.getMetricName(), savedMetric.getUnit(), savedMetric.getType(), block.getId()));
    }

    //получить все показатели
    @Override
    public List<Metric> getAllMetrics() {
        return metricRepository.findAll();
    }

    //получить показатель по id
    @Override
    public Metric getMetricById(Long id) {
        Optional<Metric> metrics = metricRepository.findById(id);
        if(metrics.isEmpty()){
            throw new InvalidIdMetricException(id);
        }
        return metrics.get();
    }

    //получить показатель по названию
    @Override
    public Metric getMetricByName(String name){
        if(name == null || name.trim().isEmpty()){
            throw new InvalidMetricNameException(name);
        }

        Optional<Metric> metrics = metricRepository.findByMetricName(name);
        if(metrics.isEmpty()){
            throw new InvalidMetricNameException(name);
        } else
            return metrics.get();
    }

    //удалить показатель по id
    @Override
    public void deleteMetricById(Long id) {
        Metric metric = getMetricById(id);
        if (metricValueRepository.existsByMetricId(id)) {
            throw new MetricHasMetricValuesException(id);
        }
        metricRepository.delete(metric);

        auditLogService.log("DELETE", "METRIC", id,
                String.format("deleted metric name=%s", metric.getMetricName()));
    }

    //удалить все показатели
    @Override
    public void deleteAllMetrics() {
        if (metricRepository.findAll().isEmpty()){
            throw new EmptyMetricsException();
        }
        if (!(metricValueRepository.count() == 0)) {
            throw new MetricHasMetricValuesException();
        }
        metricRepository.deleteAll();

        auditLogService.log("DELETE", "METRIC", null, "deleted all metrics");
    }

    //изменить название показателя с поиском по названию
    @Override
    public void patchMetricNameByName(String oldName, String newName) {
        if(oldName == null || oldName.trim().isEmpty()){
            throw new InvalidMetricNameException(oldName);
        }

        if(newName == null || newName.trim().isEmpty()){
            throw new InvalidMetricNameException(newName);
        }

        if (newName.equals(oldName)){
            throw new DuplicateNameMetricException(newName);
        }

        if(metricRepository.findByMetricName(newName).isPresent()){
            throw new DuplicateNameMetricException(newName);
        }

        Metric metric = getMetricByName(oldName);

        metric.setMetricName(newName);
        metricRepository.save(metric);

        auditLogService.log("UPDATE", "METRIC", metric.getId(),
                String.format("name: %s → %s", oldName, newName));
    }

    //изменить название показателя с поиском по id
    @Override
    public void patchMetricNameById(Long id, String newName) {
        Metric metric = getMetricById(id);
        if(newName == null || newName.trim().isEmpty()){
            throw new InvalidMetricNameException(newName);
        }

        if (newName.equals(metric.getMetricName())) {
            throw new DuplicateNameMetricException(newName);
        }

        if (metricRepository.findByMetricName(newName).isPresent()) {
            throw new DuplicateNameMetricException(newName);
        }

        String oldName = metric.getMetricName();

        metric.setMetricName(newName);
        metricRepository.save(metric);

        auditLogService.log("UPDATE", "METRIC", metric.getId(),
                String.format("name: %s → %s", oldName, newName));
    }

    //изменить единицы измерения показателя с поиском по названию
    @Override
    public void patchMetricUnitByName(String name, String newUnit) {
        if(name == null || name.trim().isEmpty()){
            throw new InvalidMetricNameException(name);
        }

        if (newUnit == null || newUnit.trim().isEmpty()) {
            throw new InvalidUnitMetricException(newUnit);
        }

        Metric metric = getMetricByName(name);

        String oldUnit = metric.getUnit();

        metric.setUnit(newUnit);
        metricRepository.save(metric);

        auditLogService.log("UPDATE", "METRIC", metric.getId(),
                String.format("unit: %s → %s", oldUnit, newUnit));
    }

    //изменить тип показателя с поиском по id
    @Override
    public void patchMetricUnitById(Long id, String newUnit) {
        if (newUnit == null || newUnit.trim().isEmpty()) {
            throw new InvalidUnitMetricException(newUnit);
        }

        Metric metric = getMetricById(id);

        String oldUnit = metric.getUnit();

        metric.setUnit(newUnit);
        metricRepository.save(metric);

        auditLogService.log("UPDATE", "METRIC", metric.getId(),
                String.format("unit: %s → %s", oldUnit, newUnit));
    }

    //получить показатели по названию блока показателей Block
    @Override
    public List<Metric> getMetricByTitleBlock(String blockTitle){
        Block block = blockServiceInterface.getBlockByTitle(blockTitle);
        List<Metric> metrics = metricRepository.findByBlockId(block.getId());
        if (metrics.isEmpty()) {
            throw new EmptyMetricsException();
        }
        return metrics;
    }

    //изменение границ показателей
    @Override
    public void patchMetricMinMaxById(Long id, BigDecimal minValue, BigDecimal maxValue) {
        if (id == null || id <= 0) {
            throw new InvalidIdMetricException(id);
        }
        Metric metric = metricRepository.findById(id)
                .orElseThrow(() -> new InvalidIdMetricException(id));

        BigDecimal oldMin = metric.getMinValue();
        BigDecimal oldMax = metric.getMaxValue();

        metric.setMinValue(minValue);
        metric.setMaxValue(maxValue);
        metricRepository.save(metric);

        auditLogService.log("UPDATE", "METRIC", metric.getId(),
                String.format("min: %s → %s, max: %s → %s", oldMin, minValue, oldMax, maxValue));
    }

}