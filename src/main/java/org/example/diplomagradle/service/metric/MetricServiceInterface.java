package org.example.diplomagradle.service.metric;

import org.example.diplomagradle.datamodel.entity.Metric;
import org.springframework.security.access.prepost.PreAuthorize;

import java.math.BigDecimal;
import java.util.List;

//интерфейс для обработки задач с сущностью Metric
public interface MetricServiceInterface {
    //добавить показатель
    public void addMetric(MetricValues values);

    //получить все показатели
    public List<Metric> getAllMetrics();

    //получить показатель по id
    public Metric getMetricById(Long id);

    //получить показатель по названию
    public Metric getMetricByName(String name);

    //удалить показатель по номеру (id)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteMetricById(Long id);

    //удалить все показатели
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteAllMetrics();

    //изменить название показателя по названию
    public void patchMetricNameByName(String oldName, String newName);

    //изменить название показателя по id
    public void patchMetricNameById(Long id, String newName);

    //изменить единицу измерения показателя по названию
    public void patchMetricUnitByName(String name, String newUnit);

    //изменить единицу измерения показателя по id
    public void patchMetricUnitById(Long id, String newUnit);

    //получить показатели по названию блока показателей Block
    public List<Metric> getMetricByTitleBlock(String blockTitle);

    //установка макс мин значений показателей
    public void patchMetricMinMaxById(Long id, BigDecimal minValue, BigDecimal maxValue);
}
