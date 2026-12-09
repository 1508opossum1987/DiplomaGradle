export function getBlockChartColors(blockTitle) {
    const t = (blockTitle || '').trim().toLowerCase()

    if (t.includes('безопас'))
        return { planColor: '#dc3545', factColor: '#ffc0cb' } // красный / розовый
    if (t.includes('качеств'))
        return { planColor: '#0d6efd', factColor: '#6f42c1' } // синий / фиолетовый
    if (t.includes('производ'))
        return { planColor: '#ffc107', factColor: '#fd7e14' } // жёлтый / оранжевый
    if (t.includes('эконом'))
        return { planColor: '#198754', factColor: '#90ee90' } // зелёный / светло-зелёный
    if (t.includes('культур'))
        return { planColor: '#0dcaf0', factColor: '#c39bd3' } // голубой / лиловый

    return { planColor: '#adb5bd', factColor: '#8b4513' } // серый / коричневый
}