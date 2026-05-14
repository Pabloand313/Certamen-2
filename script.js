document.getElementById('btnCalculate').addEventListener('click', function() {
    // 1. Captura de datos iniciales [cite: 49]
    const clientName = document.getElementById('clientName').value.trim();
    const totalBudget = parseFloat(document.getElementById('totalBudget').value);
    
    const channelRows = document.querySelectorAll('.channel-row');
    const errorContainer = document.getElementById('errorContainer');
    const resultsArea = document.getElementById('resultsArea');
    const resultsContent = document.getElementById('resultsContent');
    const totalClicksDisplay = document.getElementById('totalClicksDisplay');

    let errors = [];
    let channelsData = [];
    let sumPercentages = 0;

    // 2. Validaciones obligatorias [cite: 25, 26]
    if (clientName === "") {
        errors.push("El nombre del cliente no puede estar vacío.");
    }

    if (isNaN(totalBudget) || totalBudget <= 0) {
        errors.push("El presupuesto total debe ser un número mayor que 0.");
    }

    channelRows.forEach((row, index) => {
        const name = row.querySelector('.channel-name').value.trim();
        const pct = parseFloat(row.querySelector('.channel-pct').value);
        const cpc = parseFloat(row.querySelector('.channel-cpc').value);

        if (name === "") errors.push(`El nombre del canal ${index + 1} debe estar lleno.`);
        
        if (isNaN(pct) || pct < 0 || pct > 100) {
            errors.push(`El % del canal ${name || index + 1} debe estar entre 0 y 100.`);
        } else {
            sumPercentages += pct;
        }

        if (isNaN(cpc) || cpc <= 0) {
            errors.push(`El CPC del canal ${name || index + 1} debe ser mayor que 0.`);
        }

        channelsData.push({ name, pct, cpc });
    });

    if (sumPercentages !== 100) {
        errors.push(`Los porcentajes deben sumar 100% (actual: ${sumPercentages}%).`);
    }

    // 3. Manejo de errores visuales [cite: 45]
    if (errors.length > 0) {
        errorContainer.innerHTML = "<strong>Corrige los siguientes errores:</strong><ul>" + 
            errors.map(e => `<li>${e}</li>`).join('') + "</ul>";
        errorContainer.style.display = 'block';
        resultsArea.style.display = 'none';
        return;
    }

    errorContainer.style.display = 'none';

    // 4. Cálculos [cite: 34, 35]
    let totalMonthlyClicks = 0;
    const processedResults = channelsData.map(channel => {
        const investment = totalBudget * (channel.pct / 100);
        const estimatedClicks = investment / channel.cpc;
        totalMonthlyClicks += estimatedClicks;

        return {
            ...channel,
            investment,
            estimatedClicks
        };
    });

    // 5. Categorización y Renderizado [cite: 38, 39, 43]
    resultsContent.innerHTML = "";
    let maxClicks = Math.max(...processedResults.map(c => c.estimatedClicks));

    processedResults.forEach(res => {
        const clickShare = (res.estimatedClicks / totalMonthlyClicks) * 100;
        let category = "";

        // Lógica de categorización [cite: 39]
        if (clickShare > 50) category = "Canal Estrella";
        else if (clickShare >= 20) category = "Canal Principal";
        else if (clickShare >= 10) category = "Canal Secundario";
        else category = "Canal Marginal";

        const isMax = res.estimatedClicks === maxClicks && maxClicks > 0;

        const rowDiv = document.createElement('div');
        rowDiv.className = `result-item ${isMax ? 'star-channel' : ''}`;
        rowDiv.innerHTML = `
            <strong>${res.name}</strong> (${category})<br>
            Inversión: ${formatCLP(res.investment)} | 
            Clics: ${Math.floor(res.estimatedClicks)}
        `;
        resultsContent.appendChild(rowDiv);
    });

    totalClicksDisplay.innerText = `Total clics del mes: ${Math.floor(totalMonthlyClicks)}`;
    resultsArea.style.display = 'block';
});

// Función propia para formateo [cite: 44, 50]
function formatCLP(value) {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        minimumFractionDigits: 0
    }).format(value);
}